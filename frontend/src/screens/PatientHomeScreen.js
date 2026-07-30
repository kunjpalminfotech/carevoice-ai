import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, SafeAreaView, Modal, TextInput, Alert } from 'react-native';
import { useApp } from '../../App';
import { LogOut, Volume2, ShieldAlert, CheckCircle, Clock, AlertTriangle, Send } from 'lucide-react-native';
import LanguagePicker from '../components/LanguagePicker';
import VoiceAssistantFab from '../components/VoiceAssistantFab';

export default function PatientHomeScreen() {
  const { 
    loggedInUser, 
    language,
    todayDoses, 
    speak, 
    logout, 
    markDoseAsTaken, 
    submitHealthCheckIn,
    API_URL 
  } = useApp();

  const [isListening, setIsListening] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [voiceText, setVoiceText] = useState('');
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [symptomInput, setSymptomInput] = useState('');
  const [triageResult, setTriageResult] = useState(null);
  const [triageLoading, setTriageLoading] = useState(false);

  // Initial welcome voice message
  useEffect(() => {
    setStatusMessage(`Welcome ${loggedInUser}. CareVoice AI is active.`);
  }, []);

  const handleVoiceAssistantClick = () => {
    if (isListening) {
      setIsListening(false);
      setStatusMessage("Voice recognition stopped.");
    } else {
      setIsListening(true);
      setStatusMessage("Listening... Speak your command.");
      speak("CareVoice is listening. Please speak now.");

      // Open a modal after 1.5 seconds to simulate voice dictation or allow typing
      setTimeout(() => {
        setIsListening(false);
        setShowVoiceModal(true);
      }, 1500);
    }
  };

  const handleVoiceCommandSubmit = (commandText) => {
    setShowVoiceModal(false);
    const text = commandText || voiceText;
    if (!text.trim()) return;

    setStatusMessage(`Heard: "${text}"`);
    const lower = text.toLowerCase();

    if (lower.includes('take') || lower.includes('took') || lower.includes('done') || lower.includes('taken')) {
      const pending = todayDoses.find(d => d.status === 'PENDING');
      if (pending) {
        markDoseAsTaken(pending.id, pending.medicineId);
      } else {
        const msg = "All scheduled doses for today are already completed!";
        setStatusMessage(msg);
        speak(msg);
      }
    } else if (lower.includes('read') || lower.includes('schedule') || lower.includes('list') || lower.includes('medicine')) {
      readTodaySchedule();
    } else if (lower.includes('help') || lower.includes('guardian') || lower.includes('call') || lower.includes('son') || lower.includes('emergency')) {
      triggerEmergencyAlert();
    } else {
      // Call symptom triage with Gemini
      triageSymptom(text);
    }
    setVoiceText('');
  };

  const readTodaySchedule = () => {
    const pendingCount = todayDoses.filter(d => d.status === 'PENDING').length;
    if (todayDoses.length === 0) {
      speak("You have no medications scheduled for today.");
      return;
    }

    let speechText = `You have ${todayDoses.length} doses scheduled today. ${pendingCount} are still pending. `;
    todayDoses.forEach(d => {
      const time = new Date(d.scheduledTimeMillis).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      speechText += `At ${time}, ${d.medicineName}, ${d.dosage}. Status: ${d.status}. `;
    });

    speak(speechText);
    setStatusMessage("Read today's schedule aloud.");
  };

  const triggerEmergencyAlert = () => {
    const msg = "Alerting your caregiver Rajesh Sharma at +1 (555) 234-5678. Help is on the way.";
    setStatusMessage(msg);
    speak(msg);
    Alert.alert("Emergency Alert Sent", msg);
  };

  const triageSymptom = async (symptomText) => {
    setTriageLoading(true);
    setStatusMessage("Analyzing symptoms with Gemini AI...");
    try {
      const response = await fetch(`${API_URL}/gemini/triage-symptom`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptomText: symptomText,
          conditionSummary: "Hypertension & Type-2 Diabetes",
          language: language
        })
      });
      
      let triageMsg = `AI Assistant: For '${symptomText}', please sit comfortably and drink some water. Alert Rajesh if it worsens.`;
      if (response.ok) {
        const data = await response.json();
        triageMsg = data.triage;
      }

      setTriageResult(triageMsg);
      setStatusMessage(triageMsg);
      speak(triageMsg);

      // Save as health check-in log
      submitHealthCheckIn({
        symptomDescription: symptomText,
        voiceTranscript: symptomText,
        painLevel: 3
      });

    } catch (err) {
      console.warn("Triage API error, using fallback.", err);
      const fallbackMsg = "Please sit down and rest. We have logged this symptom and notified your caregiver.";
      setTriageResult(fallbackMsg);
      speak(fallbackMsg);
    } finally {
      setTriageLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LanguagePicker />
      
      {/* Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Namaste,</Text>
          <Text style={styles.patientName}>{loggedInUser}</Text>
        </View>
        
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <LogOut size={20} color="#E53E3E" />
          <Text style={styles.logoutText}>Exit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Voice Assistant Module */}
        <View style={styles.assistantCard}>
          <VoiceAssistantFab 
            isListening={isListening} 
            onClick={handleVoiceAssistantClick}
            statusMessage={statusMessage}
          />
          
          <View style={styles.quickCommands}>
            <TouchableOpacity style={styles.cmdBtn} onPress={() => handleVoiceCommandSubmit("I took my medicine")}>
              <Text style={styles.cmdBtnText}>"I took my pill"</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.cmdBtn} onPress={readTodaySchedule}>
              <Volume2 size={16} color="#3182CE" style={{ marginRight: 4 }} />
              <Text style={styles.cmdBtnText}>"Read schedule"</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.cmdBtn, styles.cmdBtnEmergency]} onPress={triggerEmergencyAlert}>
              <ShieldAlert size={16} color="#E53E3E" style={{ marginRight: 4 }} />
              <Text style={[styles.cmdBtnText, styles.cmdBtnTextEmergency]}>"Alert son"</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Triage / Symptom Log Bar */}
        <View style={styles.symptomCard}>
          <Text style={styles.symptomTitle}>How are you feeling today?</Text>
          <View style={styles.symptomInputRow}>
            <TextInput
              style={styles.symptomInput}
              placeholder="e.g. I feel dizzy, knee pain, stiffness..."
              placeholderTextColor="#A0AEC0"
              value={symptomInput}
              onChangeText={setSymptomInput}
            />
            <TouchableOpacity 
              style={styles.sendBtn} 
              onPress={() => {
                if (symptomInput.trim()) {
                  triageSymptom(symptomInput);
                  setSymptomInput('');
                }
              }}
            >
              <Send size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          {triageResult && (
            <View style={styles.triageResultBox}>
              <Text style={styles.triageResultText}>{triageResult}</Text>
              <TouchableOpacity style={styles.clearTriage} onPress={() => setTriageResult(null)}>
                <Text style={styles.clearTriageText}>Clear</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Scheduled Doses for Today */}
        <Text style={styles.sectionHeader}>Today's Doses</Text>
        {todayDoses.length === 0 ? (
          <View style={styles.emptyDoses}>
            <Text style={styles.emptyText}>No medicines scheduled for today.</Text>
          </View>
        ) : (
          todayDoses.map((dose) => {
            const isPending = dose.status === 'PENDING';
            const formattedTime = new Date(dose.scheduledTimeMillis).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            return (
              <View key={dose.id} style={[styles.doseCard, !isPending && styles.doseCardTaken]}>
                <View style={styles.doseInfo}>
                  <Text style={styles.doseName}>{dose.medicineName}</Text>
                  <View style={styles.doseMetaRow}>
                    <Clock size={16} color="#718096" style={{ marginRight: 4 }} />
                    <Text style={styles.doseMetaText}>{formattedTime} • {dose.dosage}</Text>
                  </View>
                </View>
                
                {isPending ? (
                  <TouchableOpacity 
                    style={styles.takeBtn}
                    onPress={() => markDoseAsTaken(dose.id, dose.medicineId)}
                  >
                    <CheckCircle size={20} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.takeBtnText}>Take</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.takenBadge}>
                    <CheckCircle size={20} color="#38A169" style={{ marginRight: 6 }} />
                    <Text style={styles.takenBadgeText}>Taken</Text>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Voice Dictation Simulator Modal */}
      <Modal
        visible={showVoiceModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowVoiceModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Speak to CareVoice AI</Text>
            <Text style={styles.modalSubtitle}>What would you like to do? Select or type below:</Text>
            
            <View style={styles.modalChoices}>
              {["I took my Metformin", "Read today schedule", "My head is aching badly", "Emergency: alert Rajesh"].map((cmd) => (
                <TouchableOpacity 
                  key={cmd} 
                  style={styles.modalChoiceBtn}
                  onPress={() => handleVoiceCommandSubmit(cmd)}
                >
                  <Text style={styles.modalChoiceText}>"{cmd}"</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.modalInput}
              placeholder="Or type voice command..."
              placeholderTextColor="#A0AEC0"
              value={voiceText}
              onChangeText={setVoiceText}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowVoiceModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.modalSubmit} 
                onPress={() => handleVoiceCommandSubmit()}
              >
                <Text style={styles.modalSubmitText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EDF2F7',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  greeting: {
    fontSize: 16,
    color: '#718096',
    fontWeight: '500',
  },
  patientName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#2D3748',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#FFF5F5',
  },
  logoutText: {
    fontSize: 14,
    color: '#E53E3E',
    fontWeight: '600',
    marginLeft: 4,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  assistantCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  quickCommands: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 8,
  },
  cmdBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#EDF2F7',
    borderRadius: 16,
    margin: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
  },
  cmdBtnEmergency: {
    backgroundColor: '#FFF5F5',
    borderColor: '#FED7D7',
  },
  cmdBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4A5568',
  },
  cmdBtnTextEmergency: {
    color: '#E53E3E',
  },
  symptomCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  symptomTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 10,
  },
  symptomInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  symptomInput: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#CBD5E0',
    paddingHorizontal: 12,
    fontSize: 15,
    color: '#2D3748',
    backgroundColor: '#F7FAFC',
    marginRight: 8,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#3182CE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  triageResultBox: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#EBF8FF',
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#3182CE',
  },
  triageResultText: {
    fontSize: 14,
    color: '#2B6CB0',
    lineHeight: 20,
  },
  clearTriage: {
    alignSelf: 'flex-end',
    marginTop: 6,
  },
  clearTriageText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#718096',
  },
  sectionHeader: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2D3748',
    marginBottom: 12,
    marginTop: 8,
  },
  emptyDoses: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
  },
  emptyText: {
    fontSize: 15,
    color: '#718096',
  },
  doseCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 12,
    borderLeftWidth: 5,
    borderLeftColor: '#DD6B20',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  doseCardTaken: {
    borderLeftColor: '#38A169',
    opacity: 0.8,
  },
  doseInfo: {
    flex: 1,
    marginRight: 12,
  },
  doseName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 4,
  },
  doseMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doseMetaText: {
    fontSize: 14,
    color: '#718096',
    fontWeight: '500',
  },
  takeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#38A169',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowColor: '#38A169',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  takeBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  takenBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6FFFA',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  takenBadgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#38A169',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2D3748',
    marginBottom: 6,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalChoices: {
    marginBottom: 16,
  },
  modalChoiceBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: '#F7FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 8,
  },
  modalChoiceText: {
    fontSize: 14,
    color: '#4A5568',
    fontWeight: '500',
  },
  modalInput: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#CBD5E0',
    paddingHorizontal: 12,
    fontSize: 15,
    backgroundColor: '#F7FAFC',
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalCancel: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 15,
    color: '#718096',
    fontWeight: '600',
  },
  modalSubmit: {
    flex: 1.5,
    backgroundColor: '#3182CE',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalSubmitText: {
    fontSize: 15,
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
