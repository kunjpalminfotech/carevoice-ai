const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const { db, initDatabase } = require('./database');
const gemini = require('./geminiService');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Initialize SQLite database
initDatabase();

// DB Helper functions wrapped in Promises
const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

// 1. Medicines APIs
app.get('/api/medicines', async (req, res) => {
  try {
    const rows = await dbAll("SELECT * FROM medicines WHERE isActive = 1 ORDER BY name ASC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/medicines', async (req, res) => {
  const { name, dosage, frequency, timeSlots, currentStock, initialStock, instructions, category, prescribedBy, language } = req.body;
  try {
    const result = await dbRun(`
      INSERT INTO medicines (name, dosage, frequency, timeSlots, currentStock, initialStock, instructions, category, prescribedBy, language, isActive)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `, [name, dosage, frequency, timeSlots, currentStock, initialStock, instructions, category || 'Pill', prescribedBy || 'Dr. Sharma', language || 'English']);
    
    const medId = result.lastID;

    // Automatically generate today's dose logs for new medicine time slots
    const slots = timeSlots.split(",").map(s => s.trim());
    const today = new Date();
    for (const slot of slots) {
      const parts = slot.split(":");
      if (parts.length === 2) {
        const hour = parseInt(parts[0]) || 8;
        const min = parseInt(parts[1]) || 0;
        const slotDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hour, min, 0, 0);

        await dbRun(`
          INSERT INTO dose_logs (medicineId, medicineName, dosage, scheduledTimeMillis, status)
          VALUES (?, ?, ?, ?, 'PENDING')
        `, [medId, name, dosage, slotDate.getTime()]);
      }
    }

    res.json({ id: medId, message: "Medicine added and logs generated." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/medicines/:id/refill', async (req, res) => {
  const { id } = req.params;
  const { addPills } = req.body;
  try {
    const med = await dbGet("SELECT * FROM medicines WHERE id = ?", [id]);
    if (!med) return res.status(404).json({ error: "Medicine not found." });

    const newStock = med.currentStock + parseInt(addPills);
    await dbRun("UPDATE medicines SET currentStock = ? WHERE id = ?", [newStock, id]);
    res.json({ id, newStock, message: `Refilled stock with ${addPills} pills.` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/medicines/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await dbRun("UPDATE medicines SET isActive = 0 WHERE id = ?", [id]);
    res.json({ message: "Medicine marked inactive/deleted." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Dose Logs APIs
app.get('/api/doses/today', async (req, res) => {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0, 0).getTime();
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999).getTime();
  
  try {
    const rows = await dbAll(`
      SELECT * FROM dose_logs 
      WHERE scheduledTimeMillis >= ? AND scheduledTimeMillis <= ? 
      ORDER BY scheduledTimeMillis ASC
    `, [startOfDay, endOfDay]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/doses/take', async (req, res) => {
  const { id, medicineId } = req.body;
  const now = Date.now();
  try {
    await dbRun("UPDATE dose_logs SET status = 'TAKEN', takenTimeMillis = ? WHERE id = ?", [now, id]);

    // Decrement stock in medicines table
    const med = await dbGet("SELECT * FROM medicines WHERE id = ?", [medicineId]);
    if (med && med.currentStock > 0) {
      const updatedStock = med.currentStock - 1;
      await dbRun("UPDATE medicines SET currentStock = ? WHERE id = ?", [updatedStock, medicineId]);
    }
    res.json({ message: "Dose marked taken and stock updated." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/doses/check-overdue', async (req, res) => {
  const { graceMinutes } = req.body;
  const graceVal = parseInt(graceMinutes) || 15;
  const cutoff = Date.now() - (graceVal * 60 * 1000);
  try {
    // Find all pending doses that scheduledTimeMillis is older than cutoff
    const overdueDoses = await dbAll("SELECT * FROM dose_logs WHERE status = 'PENDING' AND scheduledTimeMillis < ?", [cutoff]);
    const generatedAlerts = [];

    for (const dose of overdueDoses) {
      await dbRun("UPDATE dose_logs SET status = 'MISSED' WHERE id = ?", [dose.id]);

      // Seed an Alert log
      const message = `ALERT: Senior missed scheduled dose of ${dose.medicineName} (${dose.dosage}). Please contact or check in.`;
      const alertTime = Date.now();
      const guardianPhone = "+1 (555) 234-5678"; // fallback

      await dbRun(`
        INSERT INTO alert_logs (medicineName, scheduledTimeMillis, alertTimeMillis, channel, guardianPhone, status, message)
        VALUES (?, ?, ?, 'WHATSAPP & SMS', ?, 'SENT', ?)
      `, [dose.medicineName, dose.scheduledTimeMillis, alertTime, guardianPhone, message]);

      generatedAlerts.push({
        medicineName: dose.medicineName,
        message
      });
    }

    res.json({ message: `Checked overdue doses. Triggered ${generatedAlerts.length} caregiver escalations.`, alerts: generatedAlerts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Guardian APIs
app.get('/api/guardians', async (req, res) => {
  try {
    const rows = await dbAll("SELECT * FROM guardian_contacts ORDER BY id ASC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/guardians', async (req, res) => {
  const { name, phone, relationship, whatsappEnabled, smsEnabled, alertGraceMinutes } = req.body;
  try {
    const result = await dbRun(`
      INSERT INTO guardian_contacts (name, relationship, phone, whatsappEnabled, smsEnabled, alertGraceMinutes)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [name, relationship, phone, whatsappEnabled !== false ? 1 : 0, smsEnabled !== false ? 1 : 0, alertGraceMinutes || 15]);
    res.json({ id: result.lastID, message: "Guardian contact saved." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Alerts APIs
app.get('/api/alerts', async (req, res) => {
  try {
    const rows = await dbAll("SELECT * FROM alert_logs ORDER BY alertTimeMillis DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Health Logs APIs
app.get('/api/health-logs', async (req, res) => {
  try {
    const rows = await dbAll("SELECT * FROM health_logs ORDER BY timestampMillis DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/health-logs', async (req, res) => {
  const { patientName, symptomDescription, voiceTranscript, detectedSentiment, painLevel, aiSummary, recommendedActions, severityGrade } = req.body;
  const now = Date.now();
  try {
    const result = await dbRun(`
      INSERT INTO health_logs (timestampMillis, patientName, symptomDescription, voiceTranscript, detectedSentiment, painLevel, aiSummary, recommendedActions, severityGrade)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [now, patientName || 'Ramesh Sharma', symptomDescription, voiceTranscript || null, detectedSentiment, painLevel || 0, aiSummary, recommendedActions, severityGrade || 'Mild']);
    res.json({ id: result.lastID, message: "Health check-in logged." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/health-logs/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await dbRun("DELETE FROM health_logs WHERE id = ?", [id]);
    res.json({ message: "Health check-in log deleted." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Gemini Integration APIs
app.post('/api/gemini/parse-prescription', async (req, res) => {
  const { imageBase64, mimeType } = req.body;
  if (!imageBase64) return res.status(400).json({ error: "Missing imageBase64 content." });
  try {
    const result = await gemini.parsePrescriptionImage(imageBase64, mimeType);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/gemini/parse-dictation', async (req, res) => {
  const { spokenText } = req.body;
  if (!spokenText) return res.status(400).json({ error: "Missing spokenText content." });
  try {
    const result = await gemini.parseVoiceDictation(spokenText);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/gemini/drug-interactions', async (req, res) => {
  const { medicines } = req.body; // array of medicine strings: ["Amlodipine (5mg)", "Metformin (500mg)"]
  try {
    const result = await gemini.analyzeDrugInteractions(medicines || []);
    res.json({ analysis: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/gemini/explain-medicine', async (req, res) => {
  const { name, dosage, instructions, language } = req.body;
  try {
    const result = await gemini.explainMedicineForSenior(name, dosage, instructions, language || 'English');
    res.json({ explanation: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/gemini/triage-symptom', async (req, res) => {
  const { symptomText, conditionSummary, language } = req.body;
  try {
    const result = await gemini.triageSymptomAI(symptomText, conditionSummary || 'Diabetes & Hypertension', language || 'English');
    res.json({ triage: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/gemini/analyze-checkin', async (req, res) => {
  const { symptomDescription, voiceTranscript, conditionSummary, language } = req.body;
  try {
    const result = await gemini.analyzeHealthCheckIn(
      symptomDescription, 
      voiceTranscript, 
      conditionSummary || 'Diabetes & Hypertension', 
      language || 'English'
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start express server
app.listen(PORT, () => {
  console.log(`CareVoice AI Backend running on port ${PORT}`);
});
