const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'carevoice.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening SQLite database:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
  }
});

function initDatabase() {
  db.serialize(() => {
    // 1. Medicines Table
    db.run(`
      CREATE TABLE IF NOT EXISTS medicines (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        dosage TEXT NOT NULL,
        frequency TEXT NOT NULL,
        timeSlots TEXT NOT NULL,
        currentStock INTEGER NOT NULL,
        initialStock INTEGER NOT NULL,
        instructions TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Pill',
        prescribedBy TEXT NOT NULL,
        language TEXT NOT NULL DEFAULT 'English',
        isActive INTEGER NOT NULL DEFAULT 1
      )
    `);

    // 2. Dose Logs Table
    db.run(`
      CREATE TABLE IF NOT EXISTS dose_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        medicineId INTEGER NOT NULL,
        medicineName TEXT NOT NULL,
        dosage TEXT NOT NULL,
        scheduledTimeMillis INTEGER NOT NULL,
        takenTimeMillis INTEGER,
        status TEXT NOT NULL DEFAULT 'PENDING',
        notes TEXT
      )
    `);

    // 3. Guardian Contacts Table
    db.run(`
      CREATE TABLE IF NOT EXISTS guardian_contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        relationship TEXT NOT NULL,
        phone TEXT NOT NULL,
        whatsappEnabled INTEGER NOT NULL DEFAULT 1,
        smsEnabled INTEGER NOT NULL DEFAULT 1,
        alertGraceMinutes INTEGER NOT NULL DEFAULT 15
      )
    `);

    // 4. Alert Logs Table
    db.run(`
      CREATE TABLE IF NOT EXISTS alert_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        medicineName TEXT NOT NULL,
        scheduledTimeMillis INTEGER NOT NULL,
        alertTimeMillis INTEGER NOT NULL,
        channel TEXT NOT NULL,
        guardianPhone TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'SENT',
        message TEXT NOT NULL
      )
    `);

    // 5. Health Logs Table
    db.run(`
      CREATE TABLE IF NOT EXISTS health_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestampMillis INTEGER NOT NULL,
        patientName TEXT NOT NULL DEFAULT 'Senior Patient',
        symptomDescription TEXT NOT NULL,
        voiceTranscript TEXT,
        detectedSentiment TEXT NOT NULL,
        painLevel INTEGER NOT NULL DEFAULT 0,
        aiSummary TEXT NOT NULL,
        recommendedActions TEXT NOT NULL,
        severityGrade TEXT NOT NULL DEFAULT 'Mild'
      )
    `);

    // Check if data is already seeded
    db.get("SELECT COUNT(*) as count FROM guardian_contacts", [], (err, row) => {
      if (err) {
        console.error("Error checking db initialization:", err.message);
        return;
      }
      if (row.count === 0) {
        seedInitialData();
      }
    });
  });
}

function seedInitialData() {
  console.log("Seeding initial data...");

  // Seed Guardian
  db.run(`
    INSERT INTO guardian_contacts (name, relationship, phone, whatsappEnabled, smsEnabled, alertGraceMinutes)
    VALUES (?, ?, ?, ?, ?, ?)
  `, ["Rajesh Sharma", "Son / Primary Guardian", "+1 (555) 234-5678", 1, 1, 15]);

  // Seed Medicines
  const medicines = [
    {
      name: "Amlodipine (BP Pill)",
      dosage: "5 mg",
      frequency: "Once Daily",
      timeSlots: "08:00",
      currentStock: 14,
      initialStock: 30,
      instructions: "Take in morning with half glass of water before breakfast.",
      category: "Pill",
      prescribedBy: "Dr. Mehta (Cardiologist)",
      language: "English"
    },
    {
      name: "Metformin (Diabetes)",
      dosage: "500 mg",
      frequency: "Twice Daily",
      timeSlots: "08:30,20:00",
      currentStock: 4, // Low stock warning!
      initialStock: 30,
      instructions: "Take after meal. Do not skip evening dose.",
      category: "Pill",
      prescribedBy: "Dr. Mehta",
      language: "English"
    },
    {
      name: "Vitamin D3 Supplement",
      dosage: "60,000 IU",
      frequency: "Once Daily",
      timeSlots: "14:00",
      currentStock: 20,
      initialStock: 30,
      instructions: "Take afternoon after milk or meal.",
      category: "Pill",
      prescribedBy: "Dr. Gupta",
      language: "English"
    }
  ];

  const stmt = db.prepare(`
    INSERT INTO medicines (name, dosage, frequency, timeSlots, currentStock, initialStock, instructions, category, prescribedBy, language, isActive)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  medicines.forEach((m) => {
    stmt.run([m.name, m.dosage, m.frequency, m.timeSlots, m.currentStock, m.initialStock, m.instructions, m.category, m.prescribedBy, m.language]);
  });
  stmt.finalize();

  // Create scheduled times for today
  const today = new Date();
  const getMillis = (hour, min) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hour, min, 0, 0);
    return d.getTime();
  };

  const morningMillis = getMillis(8, 0);
  const morningDiabetesMillis = getMillis(8, 30);
  const afternoonMillis = getMillis(14, 0);
  const eveningMillis = getMillis(20, 0);
  const now = Date.now();

  // Seed Dose Logs: 
  // Medicine 1 (Amlodipine) taken at 8:12 AM
  db.run(`
    INSERT INTO dose_logs (medicineId, medicineName, dosage, scheduledTimeMillis, takenTimeMillis, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [1, "Amlodipine (BP Pill)", "5 mg", morningMillis, morningMillis + 1000 * 60 * 12, "TAKEN", "Confirmed via Voice Command"]);

  // Medicine 2 (Metformin) taken at 8:35 AM
  db.run(`
    INSERT INTO dose_logs (medicineId, medicineName, dosage, scheduledTimeMillis, takenTimeMillis, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [2, "Metformin (Diabetes)", "500 mg", morningDiabetesMillis, morningDiabetesMillis + 1000 * 60 * 5, "TAKEN", null]);

  // Medicine 3 (Vitamin D3) pending at 2:00 PM
  db.run(`
    INSERT INTO dose_logs (medicineId, medicineName, dosage, scheduledTimeMillis, takenTimeMillis, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [3, "Vitamin D3 Supplement", "60,000 IU", afternoonMillis, null, "PENDING", null]);

  // Medicine 2 (Metformin evening) pending at 8:00 PM
  db.run(`
    INSERT INTO dose_logs (medicineId, medicineName, dosage, scheduledTimeMillis, takenTimeMillis, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [2, "Metformin (Diabetes)", "500 mg", eveningMillis, null, "PENDING", null]);

  // Seed Alert Log (yesterday missed dose)
  const oneDayAgo = 24 * 60 * 60 * 1000;
  db.run(`
    INSERT INTO alert_logs (medicineName, scheduledTimeMillis, alertTimeMillis, channel, guardianPhone, status, message)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [
    "Metformin (Diabetes)", 
    eveningMillis - oneDayAgo, 
    eveningMillis - oneDayAgo + (20 * 60 * 1000), 
    "WHATSAPP & SMS", 
    "+1 (555) 234-5678", 
    "SENT", 
    "Alert: Senior missed 8:00 PM Metformin dose! Escalation triggered to Rajesh Sharma."
  ]);

  // Seed initial Health Log
  db.run(`
    INSERT INTO health_logs (timestampMillis, patientName, symptomDescription, voiceTranscript, detectedSentiment, painLevel, aiSummary, recommendedActions, severityGrade)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    now - (3 * 60 * 60 * 1000),
    "Ramesh Sharma",
    "Slight morning stiffness in knees after walking, feeling a bit tired but overall good.",
    "I woke up feeling slightly stiff in my knees today, but after taking my morning BP pill I feel better.",
    "Calm & Reassured",
    2,
    "Patient reported mild morning knee stiffness (Pain level 2/10) with calm, positive vocal sentiment after taking morning BP dose.",
    "Gentle 10-min morning leg stretches, stay hydrated, maintain daily Metformin & BP medication schedule.",
    "Mild"
  ]);

  console.log("Database seeded successfully.");
}

module.exports = {
  db,
  initDatabase
};
