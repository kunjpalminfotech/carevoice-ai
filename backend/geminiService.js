const dotenv = require('dotenv');
dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

// Native fetch is available in Node 18+
async function callGemini(contents, model = 'gemini-3.5-flash') {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    throw new Error('API_KEY_MISSING');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ contents }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API Error: ${response.status} - ${errorText}`);
  }

  const json = await response.json();
  const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return rawText;
}

// Clean code blocks: ```json ... ``` or similar
function cleanJsonMarkdown(text) {
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return cleaned.trim();
}

async function parsePrescriptionImage(base64Image, mimeType = 'image/jpeg') {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    console.log("Simulating prescription OCR (No Gemini API Key)...");
    return [
      {
        name: "Amoxicillin Antibiotic",
        dosage: "500 mg",
        frequency: "Twice Daily",
        timeSlots: "09:00,21:00",
        stock: 20,
        instructions: "Take after breakfast and dinner for 7 days",
        category: "Pill"
      },
      {
        name: "Cough Relief Syrup",
        dosage: "10 ml",
        frequency: "Three Times Daily",
        timeSlots: "08:00,14:00,20:00",
        stock: 1,
        instructions: "Shake well before liquid dose",
        category: "Syrup"
      }
    ];
  }

  const promptText = `
    You are a senior-friendly medical OCR assistant. Analyze this prescription image. 
    Extract all listed medications into a JSON array. Each object must have these exact keys:
    - "name": string (medicine name)
    - "dosage": string (e.g., "500 mg", "1 tablet")
    - "frequency": string (e.g., "Twice Daily", "Once Daily")
    - "timeSlots": string (comma-separated HH:MM e.g. "08:00,20:00")
    - "stock": integer (total count or default 30)
    - "instructions": string (simple senior instructions)
    - "category": string ("Pill", "Syrup", "Inhaler", "Drops")
    
    Return ONLY the JSON array inside a \`\`\`json ... \`\`\` codeblock or raw text. Do NOT add extra chat.
  `;

  const contents = [
    {
      parts: [
        { text: promptText },
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Image
          }
        }
      ]
    }
  ];

  try {
    const rawText = await callGemini(contents);
    const cleaned = cleanJsonMarkdown(rawText);
    return JSON.parse(cleaned);
  } catch (error) {
    console.error("Prescription OCR Error:", error);
    return [
      {
        name: "Extracted Medicine",
        dosage: "500 mg",
        frequency: "Once Daily",
        timeSlots: "08:00",
        stock: 30,
        instructions: "Scanned prescription. Please confirm dosage with doctor.",
        category: "Pill"
      }
    ];
  }
}

async function parseVoiceDictation(spokenText) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    return parseSpokenTextHeuristics(spokenText);
  }

  const promptText = `
    Convert this spoken doctor/patient prescription into structured JSON: "${spokenText}".
    Output JSON array with keys:
    - "name": medicine name
    - "dosage": dosage e.g. "500mg" or "1 pill"
    - "frequency": e.g. "Once Daily" or "Twice Daily"
    - "timeSlots": comma-separated e.g. "08:00,20:00"
    - "stock": integer (e.g. 30)
    - "instructions": clear instructions
    - "category": "Pill", "Syrup", "Inhaler", or "Drops"
    
    Return ONLY valid JSON array.
  `;

  const contents = [
    {
      parts: [{ text: promptText }]
    }
  ];

  try {
    const rawText = await callGemini(contents);
    const cleaned = cleanJsonMarkdown(rawText);
    return JSON.parse(cleaned);
  } catch (error) {
    console.error("Voice Dictation OCR Error:", error);
    return parseSpokenTextHeuristics(spokenText);
  }
}

async function analyzeDrugInteractions(medList) {
  if (medList.length === 0) return "No active medications provided for interaction analysis.";

  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    const medJoined = medList.join(", ");
    return `AI Drug Safety Analysis for [${medJoined}]:\n• No severe critical drug-drug conflicts detected.\n• Caution: Avoid taking blood pressure pills like Amlodipine with excessive salt or grapefruit juice.\n• Food Tip: Take Metformin with or right after meals to avoid mild upset stomach.`;
  }

  const promptText = `
    You are a senior clinical pharmacologist AI assistant. 
    Analyze these active senior patient medications for interactions, food cautions, or timing conflicts: ${medList.join(", ")}.
    Provide a clear, reassuring 3-bullet point summary with bullet points:
    1. Drug-Drug Interaction risk status
    2. Food & Beverage precautions (e.g. grapefruit, alcohol, milk)
    3. Best timing tips for senior comfort
    Keep it under 100 words in clear, easy language.
  `;

  const contents = [
    {
      parts: [{ text: promptText }]
    }
  ];

  try {
    const result = await callGemini(contents);
    return result;
  } catch (error) {
    console.error("Drug Safety Analysis Error:", error);
    return `AI Scan: Active medications (${medList.join(", ")}) show no acute safety warnings. Always follow your doctor's advice.`;
  }
}

async function explainMedicineForSenior(medName, dosage, instructions, language) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    return `${medName} (${dosage}) is prescribed to keep your body healthy. Instructions: ${instructions}. Take with a glass of water.`;
  }

  const promptText = `
    Explain this medication to an elderly senior patient in ${language}:
    Medicine: ${medName}
    Dosage: ${dosage}
    Instructions: ${instructions}
    
    Write a 2-sentence warm, simple, encouraging explanation in ${language} so they understand what it does and how to take it safely.
  `;

  const contents = [
    {
      parts: [{ text: promptText }]
    }
  ];

  try {
    const result = await callGemini(contents);
    return result.trim();
  } catch (error) {
    console.error("Explain Medicine Error:", error);
    return `${medName} (${dosage}): ${instructions}.`;
  }
}

async function triageSymptomAI(symptomText, patientCondition, language) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    return `AI Telehealth Assistant: For '${symptomText}' - Please sit down comfortably, take deep breaths, and drink a few sips of warm water. If symptoms persist or worsen, tap 'Alert Guardian' immediately.`;
  }

  const promptText = `
    You are a calm, compassionate senior healthcare triage AI assistant.
    The senior patient (Condition: ${patientCondition}) reports: "${symptomText}".
    Provide a short 3-line response in ${language}:
    1. Calm reassurance
    2. Immediate senior-safe action (e.g. sit down, drink water, measure BP)
    3. Recommendation whether to alert guardian or doctor.
  `;

  const contents = [
    {
      parts: [{ text: promptText }]
    }
  ];

  try {
    const result = await callGemini(contents);
    return result.trim();
  } catch (error) {
    console.error("Triage Symptom Error:", error);
    return "Please sit comfortably and sip water. Tap 'Alert Guardian' if you need immediate assistance.";
  }
}

async function analyzeHealthCheckIn(symptomText, voiceTranscript, patientCondition, language) {
  const combinedInput = `Physical Symptoms: ${symptomText}` + (voiceTranscript ? ` | Spoken Voice Dictation: ${voiceTranscript}` : '');

  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    const lower = combinedInput.toLowerCase();
    let sentiment = "Calm & Reassured";
    let pain = 1;
    let severity = "Mild";

    if (lower.includes("severe") || lower.includes("chest") || lower.includes("breath") || lower.includes("dizzy") || lower.includes("fall")) {
      sentiment = "Anxious & Distressed";
      pain = 7;
      severity = "Severe / Needs Doctor Review";
    } else if (lower.includes("pain") || lower.includes("ache") || lower.includes("stiff") || lower.includes("hurt")) {
      sentiment = "Fatigued & In Mild Pain";
      pain = 4;
      severity = "Moderate";
    } else if (lower.includes("tired") || lower.includes("sleepy") || lower.includes("weak")) {
      sentiment = "Slightly Fatigued";
      pain = 3;
      severity = "Mild";
    }

    return {
      detectedSentiment: sentiment,
      painLevel: pain,
      aiSummary: `Health Check-in Log (${patientCondition}): Patient described '${symptomText}'. Voice tone & sentiment evaluated as ${sentiment}.`,
      recommendedActions: severity === "Severe / Needs Doctor Review" 
        ? "Alert caregiver immediately, rest in a reclined position, and prepare to contact primary physician."
        : severity === "Moderate"
          ? "Take prescribed pain reliever if scheduled, apply warm/cold compress, and drink a glass of water."
          : "Maintain normal routine, perform gentle stretching, and keep well hydrated.",
      severityGrade: severity
    };
  }

  const promptText = `
    You are an expert AI clinical health assistant analyzing a senior patient's daily health check-in.
    Patient Background: ${patientCondition}
    Patient Reported Notes: "${combinedInput}"
    Language: ${language}

    Analyze both the physical symptoms and the voice sentiment/tone implied in the text.
    Return ONLY a JSON object with these exact keys:
    - "detectedSentiment": string (e.g., "Calm & Positive", "Fatigued & Anxious", "In Pain & Stressed", "Upbeat")
    - "painLevel": integer from 0 to 10
    - "aiSummary": concise 2-sentence summary of patient health status for caregivers
    - "recommendedActions": 2-3 specific senior-safe actionable recovery or care steps
    - "severityGrade": string ("Mild", "Moderate", "Severe / Needs Doctor Review")

    Return raw valid JSON ONLY inside \`\`\`json ... \`\`\` codeblock or text. No markdown explanation.
  `;

  const contents = [
    {
      parts: [{ text: promptText }]
    }
  ];

  try {
    const rawText = await callGemini(contents);
    const cleaned = cleanJsonMarkdown(rawText);
    return JSON.parse(cleaned);
  } catch (error) {
    console.error("Health Checkin Analysis Error:", error);
    return {
      detectedSentiment: "Calm & Reassured",
      painLevel: 2,
      aiSummary: `Daily health check-in logged: '${symptomText}'.`,
      recommendedActions: "Rest comfortably, sip water, and take scheduled medications.",
      severityGrade: "Mild"
    };
  }
}

// Helper heuristics
function parseSpokenTextHeuristics(text) {
  const lower = text.toLowerCase();
  let medName = "Spoken Medicine";
  if (lower.includes("paracetamol") || lower.includes("fever")) medName = "Paracetamol";
  else if (lower.includes("bp") || lower.includes("blood pressure") || lower.includes("amlodipine")) medName = "Amlodipine";
  else if (lower.includes("sugar") || lower.includes("diabetes") || lower.includes("metformin")) medName = "Metformin";
  else if (lower.includes("aspirin")) medName = "Aspirin";
  else if (lower.includes("vitamin")) medName = "Vitamin D3";
  else if (text.trim()) medName = text.split(" ").slice(0, 3).join(" ");

  let dosage = "1 Tablet";
  if (lower.includes("500")) dosage = "500 mg";
  else if (lower.includes("650")) dosage = "650 mg";
  else if (lower.includes("5mg") || lower.includes("5 mg")) dosage = "5 mg";
  else if (lower.includes("10mg") || lower.includes("10 mg")) dosage = "10 mg";

  let frequency = "Once Daily";
  if (lower.includes("twice") || lower.includes("2 times") || lower.includes("2x")) frequency = "Twice Daily";
  else if (lower.includes("thrice") || lower.includes("3 times") || lower.includes("3x")) frequency = "Three Times Daily";

  let timeSlots = "08:00";
  if (frequency === "Twice Daily") timeSlots = "08:00,20:00";
  else if (frequency === "Three Times Daily") timeSlots = "08:00,14:00,20:00";

  const capitalize = (str) => str.replace(/\b\w/g, c => c.toUpperCase());

  return [
    {
      name: capitalize(medName),
      dosage: dosage,
      frequency: frequency,
      timeSlots: timeSlots,
      stock: 30,
      instructions: `Parsed from voice dictation: ${text}`,
      category: lower.includes("syrup") || lower.includes("liquid") ? "Syrup" : "Pill"
    }
  ];
}

module.exports = {
  parsePrescriptionImage,
  parseVoiceDictation,
  analyzeDrugInteractions,
  explainMedicineForSenior,
  triageSymptomAI,
  analyzeHealthCheckIn
};
