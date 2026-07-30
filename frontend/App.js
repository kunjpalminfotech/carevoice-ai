import React, { createContext, useState, useEffect, useContext } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as Speech from 'expo-speech';

// Import screens
import LoginScreen from './src/screens/LoginScreen';
import PatientHomeScreen from './src/screens/PatientHomeScreen';
import GuardianDashboard from './src/screens/GuardianDashboard';
import DoctorPortal from './src/screens/DoctorPortal';
import PrescriptionScanner from './src/screens/PrescriptionScanner';

// API Configuration
const API_URL = 'http://localhost:5000/api'; // Fallback to http://10.0.2.2:5000 in emulators if needed

// Context Setup
export const AppContext = createContext();

export const useApp = () => useContext(AppContext);

const Stack = createStackNavigator();

const LANGUAGE_MAP = {
  'English': 'en-US',
  'Hindi / हिंदी': 'hi-IN',
  'Gujarati / ગુજરાતી': 'gu-IN',
  'Spanish / Español': 'es-ES',
  'French / Français': 'fr-FR',
  'German / Deutsch': 'de-DE',
  'Marathi / मराठी': 'mr-IN',
  'Tamil / தமிழ்': 'ta-IN',
  'Telugu / తెలుగు': 'te-IN'
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState('Ramesh Sharma');
  const [role, setRole] = useState('PATIENT'); // PATIENT, GUARDIAN, DOCTOR
  const [language, setLanguage] = useState('English');
  const [managedPatients, setManagedPatients] = useState([
    {
      id: "PAT_01",
      name: "Ramesh Sharma",
      age: 72,
      relation: "Father",
      phone: "+1 (555) 019-2831",
      primaryDoctor: "Dr. A. K. Mehta",
      conditionSummary: "Hypertension & Type-2 Diabetes",
      adherencePercentage: 95
    },
    {
      id: "PAT_02",
      name: "Kamla Sharma",
      age: 68,
      relation: "Mother",
      phone: "+1 (555) 019-2832",
      primaryDoctor: "Dr. S. Gupta",
      conditionSummary: "Osteoarthritis & Hypothyroidism",
      adherencePercentage: 88
    },
    {
      id: "PAT_03",
      name: "Sita Devi",
      age: 76,
      relation: "Aunt",
      phone: "+1 (555) 019-2833",
      primaryDoctor: "Dr. A. K. Mehta",
      conditionSummary: "Cardiovascular Care",
      adherencePercentage: 100
    }
  ]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [medicines, setMedicines] = useState([]);
  const [todayDoses, setTodayDoses] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [healthLogs, setHealthLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  // Initialize selected patient
  useEffect(() => {
    if (managedPatients.length > 0 && !selectedPatient) {
      setSelectedPatient(managedPatients[0]);
    }
  }, [managedPatients]);

  // Load data from Backend (with Offline Fallbacks)
  const loadData = async () => {
    try {
      const medRes = await fetch(`${API_URL}/medicines`);
      if (medRes.ok) {
        const data = await medRes.json();
        setMedicines(data);
      }

      const doseRes = await fetch(`${API_URL}/doses/today`);
      if (doseRes.ok) {
        const data = await doseRes.json();
        setTodayDoses(data);
      }

      const alertRes = await fetch(`${API_URL}/alerts`);
      if (alertRes.ok) {
        const data = await alertRes.json();
        setAlerts(data);
      }

      const healthRes = await fetch(`${API_URL}/health-logs`);
      if (healthRes.ok) {
        const data = await healthRes.json();
        setHealthLogs(data);
      }
      
      const guardianRes = await fetch(`${API_URL}/guardians`);
      // We could use guardian contacts as well
    } catch (err) {
      console.warn("Backend offline, using local state variables.", err);
      // Fallback Seed Data
      if (medicines.length === 0) {
        setMedicines([
          { id: 1, name: "Amlodipine (BP Pill)", dosage: "5 mg", frequency: "Once Daily", timeSlots: "08:00", currentStock: 14, initialStock: 30, instructions: "Take in morning with half glass of water.", category: "Pill", prescribedBy: "Dr. Mehta", language: "English" },
          { id: 2, name: "Metformin (Diabetes)", dosage: "500 mg", frequency: "Twice Daily", timeSlots: "08:30,20:00", currentStock: 4, initialStock: 30, instructions: "Take after meals.", category: "Pill", prescribedBy: "Dr. Mehta", language: "English" },
          { id: 3, name: "Vitamin D3 Supplement", dosage: "60,000 IU", frequency: "Once Daily", timeSlots: "14:00", currentStock: 20, initialStock: 30, instructions: "Take after lunch.", category: "Pill", prescribedBy: "Dr. Gupta", language: "English" }
        ]);
        const morning = new Date(); morning.setHours(8,0,0,0);
        const morningD = new Date(); morningD.setHours(8,30,0,0);
        const afternoon = new Date(); afternoon.setHours(14,0,0,0);
        const evening = new Date(); evening.setHours(20,0,0,0);
        setTodayDoses([
          { id: 1, medicineId: 1, medicineName: "Amlodipine (BP Pill)", dosage: "5 mg", scheduledTimeMillis: morning.getTime(), takenTimeMillis: morning.getTime() + 12*60*1000, status: "TAKEN", notes: "Confirmed via Voice" },
          { id: 2, medicineId: 2, medicineName: "Metformin (Diabetes)", dosage: "500 mg", scheduledTimeMillis: morningD.getTime(), takenTimeMillis: morningD.getTime() + 5*60*1000, status: "TAKEN" },
          { id: 3, medicineId: 3, medicineName: "Vitamin D3 Supplement", dosage: "60,000 IU", scheduledTimeMillis: afternoon.getTime(), takenTimeMillis: null, status: "PENDING" },
          { id: 4, medicineId: 2, medicineName: "Metformin (Diabetes)", dosage: "500 mg", scheduledTimeMillis: evening.getTime(), takenTimeMillis: null, status: "PENDING" }
        ]);
        setAlerts([
          { id: 1, medicineName: "Metformin (Diabetes)", scheduledTimeMillis: evening.getTime() - 24*60*60*1000, alertTimeMillis: evening.getTime() - 24*60*60*1000 + 20*60*1000, channel: "WHATSAPP & SMS", guardianPhone: "+1 (555) 234-5678", status: "SENT", message: "Alert: Senior missed Metformin dose!" }
        ]);
        setHealthLogs([
          { id: 1, timestampMillis: Date.now() - 3*60*60*1000, patientName: "Ramesh Sharma", symptomDescription: "Slight morning stiffness", voiceTranscript: "I felt slightly stiff", detectedSentiment: "Calm", painLevel: 2, aiSummary: "Mild knee stiffness", recommendedActions: "Leg stretches", severityGrade: "Mild" }
        ]);
      }
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Multilingual Text-to-Speech Helper
  const speak = (text, customLang = null) => {
    const activeLang = customLang || language;
    const locale = LANGUAGE_MAP[activeLang] || 'en-US';
    
    // Stop any current speech
    Speech.stop();
    
    // CareVoice rules require gentle 0.85f rate
    Speech.speak(text, {
      language: locale,
      rate: 0.85,
      pitch: 1.0,
      onError: (err) => console.warn("TTS Error:", err)
    });
  };

  // Actions
  const handleLogin = (userRole, name) => {
    setRole(userRole);
    setLoggedInUser(name);
    setIsLoggedIn(true);

    const patientMatch = managedPatients.find(p => p.name.toLowerCase().includes(name.toLowerCase()));
    if (patientMatch) {
      setSelectedPatient(patientMatch);
    } else if (managedPatients.length > 0) {
      setSelectedPatient(managedPatients[0]);
    }

    if (userRole === 'PATIENT') {
      speak(`Welcome ${name}. CareVoice AI is active.`);
    } else {
      speak(`Logged in as caregiver ${name}.`);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    speak("Logged out successfully.");
  };

  const handleSetLanguage = (lang) => {
    setLanguage(lang);
    speak(`Language changed to ${lang}`, lang);
  };

  const markDoseAsTaken = async (doseId, medicineId) => {
    try {
      const response = await fetch(`${API_URL}/doses/take`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: doseId, medicineId })
      });
      if (response.ok) {
        loadData();
      } else {
        throw new Error("Failed to mark taken on server");
      }
    } catch (err) {
      // Local fallback
      setTodayDoses(prev => prev.map(d => {
        if (d.id === doseId) {
          return { ...d, status: 'TAKEN', takenTimeMillis: Date.now() };
        }
        return d;
      }));
      setMedicines(prev => prev.map(m => {
        if (m.id === medicineId && m.currentStock > 0) {
          return { ...m, currentStock: m.currentStock - 1 };
        }
        return m;
      }));
    }
    const dose = todayDoses.find(d => d.id === doseId);
    speak(`Wonderful! You took ${dose ? dose.medicineName : 'your medicine'}.`);
  };

  const refillStock = async (medicineId, addPills) => {
    try {
      const response = await fetch(`${API_URL}/medicines/${medicineId}/refill`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addPills })
      });
      if (response.ok) {
        loadData();
      } else {
        throw new Error("Failed to refill on server");
      }
    } catch (err) {
      // Local fallback
      setMedicines(prev => prev.map(m => {
        if (m.id === medicineId) {
          return { ...m, currentStock: m.currentStock + parseInt(addPills) };
        }
        return m;
      }));
    }
    speak(`Added ${addPills} pills to stock.`);
  };

  const addMedicine = async (med) => {
    try {
      const response = await fetch(`${API_URL}/medicines`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(med)
      });
      if (response.ok) {
        loadData();
      } else {
        throw new Error("Failed to save on server");
      }
    } catch (err) {
      // Local fallback
      const newMed = { id: Date.now(), ...med, currentStock: med.stock, initialStock: med.stock, isActive: 1 };
      setMedicines(prev => [...prev, newMed]);
      
      // Generate today's logs locally
      const slots = med.timeSlots.split(",").map(s => s.trim());
      slots.forEach(slot => {
        const parts = slot.split(":");
        const hour = parseInt(parts[0]) || 8;
        const min = parseInt(parts[1]) || 0;
        const d = new Date(); d.setHours(hour, min, 0, 0);
        setTodayDoses(prev => [
          ...prev,
          { id: Date.now() + Math.random(), medicineId: newMed.id, medicineName: med.name, dosage: med.dosage, scheduledTimeMillis: d.getTime(), takenTimeMillis: null, status: 'PENDING' }
        ]);
      });
    }
    speak(`Added ${med.name} to prescription schedule.`);
  };

  const submitHealthCheckIn = async (checkIn) => {
    // CheckIn has: symptomDescription, voiceTranscript, painLevel
    setLoading(true);
    try {
      // 1. Analyze with Gemini
      const analysisResponse = await fetch(`${API_URL}/gemini/analyze-checkin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptomDescription: checkIn.symptomDescription,
          voiceTranscript: checkIn.voiceTranscript,
          conditionSummary: selectedPatient ? selectedPatient.conditionSummary : '',
          language: language
        })
      });

      let analysis = {
        detectedSentiment: "Calm & Positive",
        painLevel: checkIn.painLevel,
        aiSummary: "Logged health check-in successfully.",
        recommendedActions: "Stay hydrated and rest comfortably.",
        severityGrade: "Mild"
      };

      if (analysisResponse.ok) {
        analysis = await analysisResponse.json();
      }

      // 2. Save health log
      const saveResponse = await fetch(`${API_URL}/health-logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName: selectedPatient ? selectedPatient.name : loggedInUser,
          symptomDescription: checkIn.symptomDescription,
          voiceTranscript: checkIn.voiceTranscript,
          detectedSentiment: analysis.detectedSentiment,
          painLevel: checkIn.painLevel || analysis.painLevel,
          aiSummary: analysis.aiSummary,
          recommendedActions: analysis.recommendedActions,
          severityGrade: analysis.severityGrade
        })
      });

      if (saveResponse.ok) {
        loadData();
      } else {
        throw new Error("Failed to save health log on server");
      }

      setLoading(false);
      const spokenFeedback = `Health check-in logged. Sentiment: ${analysis.detectedSentiment}. Recommendation: ${analysis.recommendedActions}`;
      speak(spokenFeedback);
      return analysis;
    } catch (err) {
      setLoading(false);
      console.error(err);
      // Local fallback
      const fallbackAnalysis = {
        detectedSentiment: "Calm & Reassured",
        painLevel: checkIn.painLevel || 2,
        aiSummary: `Checked in for symptom: ${checkIn.symptomDescription}`,
        recommendedActions: "Rest in a comfortable position, sip water, and monitor status.",
        severityGrade: "Mild"
      };
      const newLog = {
        id: Date.now(),
        timestampMillis: Date.now(),
        patientName: selectedPatient ? selectedPatient.name : loggedInUser,
        symptomDescription: checkIn.symptomDescription,
        voiceTranscript: checkIn.voiceTranscript,
        ...fallbackAnalysis
      };
      setHealthLogs(prev => [newLog, ...prev]);
      const feedback = `Logged check-in. ${fallbackAnalysis.recommendedActions}`;
      speak(feedback);
      return fallbackAnalysis;
    }
  };

  const deleteHealthLog = async (id) => {
    try {
      const response = await fetch(`${API_URL}/health-logs/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        loadData();
      }
    } catch (err) {
      setHealthLogs(prev => prev.filter(l => l.id !== id));
    }
  };

  const runOverdueCheck = async () => {
    try {
      const response = await fetch(`${API_URL}/doses/check-overdue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ graceMinutes: 15 })
      });
      if (response.ok) {
        const resData = await response.json();
        if (resData.alerts && resData.alerts.length > 0) {
          speak(`Escalated ${resData.alerts.length} missed doses to your guardian.`);
        }
        loadData();
      }
    } catch (err) {
      console.warn("Could not check overdue logs", err);
    }
  };

  const addNewPatient = (patient) => {
    const newPatient = {
      id: `PAT_${Math.floor(1000 + Math.random() * 9000)}`,
      adherencePercentage: 100,
      ...patient
    };
    setManagedPatients(prev => [...prev, newPatient]);
    setSelectedPatient(newPatient);
    speak(`Added patient profile for ${patient.name}.`);
  };

  const value = {
    isLoggedIn,
    loggedInUser,
    role,
    language,
    managedPatients,
    selectedPatient,
    medicines,
    todayDoses,
    alerts,
    healthLogs,
    loading,
    speak,
    login: handleLogin,
    logout: handleLogout,
    setLanguage: handleSetLanguage,
    setRole,
    setSelectedPatient,
    markDoseAsTaken,
    refillStock,
    addMedicine,
    submitHealthCheckIn,
    deleteHealthLog,
    runOverdueCheck,
    addNewPatient,
    API_URL
  };

  return (
    <AppContext.Provider value={value}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!isLoggedIn ? (
            <Stack.Screen name="Login" component={LoginScreen} />
          ) : (
            <>
              {role === 'PATIENT' && (
                <Stack.Screen name="PatientHome" component={PatientHomeScreen} />
              )}
              {role === 'GUARDIAN' && (
                <>
                  <Stack.Screen name="GuardianHome" component={GuardianDashboard} />
                  <Stack.Screen name="Scanner" component={PrescriptionScanner} />
                </>
              )}
              {role === 'DOCTOR' && (
                <Stack.Screen name="DoctorPortal" component={DoctorPortal} />
              )}
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </AppContext.Provider>
  );
}
