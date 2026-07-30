import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, SafeAreaView, Modal, TextInput, Alert } from 'react-native';
import { useApp } from '../../App';
import { LogOut, Plus, Scan, BatteryCharging, AlertCircle, Trash2, ShieldAlert, Heart, Calendar } from 'lucide-react-native';
import LanguagePicker from '../components/LanguagePicker';

export default function GuardianDashboard({ navigation }) {
  const {
    loggedInUser,
    role,
    managedPatients,
    selectedPatient,
    setSelectedPatient,
    addNewPatient,
    medicines,
    alerts,
    healthLogs,
    refillStock,
    addMedicine,
    deleteHealthLog,
    runOverdueCheck,
    logout,
    speak,
    setRole
  } = useApp();

  const [showAddPatientModal, setShowAddPatientModal] = useState(false);
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientAge, setNewPatientAge] = useState('');
  const [newPatientRelation, setNewPatientRelation] = useState('');
  const [newPatientPhone, setNewPatientPhone] = useState('');
  const [newPatientDoctor, setNewPatientDoctor] = useState('');
  const [newPatientCondition, setNewPatientCondition] = useState('');

  const [showAddMedModal, setShowAddMedModal] = useState(false);
  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('');
  const [medFrequency, setMedFrequency] = useState('Once Daily');
  const [medTimeSlots, setMedTimeSlots] = useState('08:00');
  const [medStock, setMedStock] = useState('30');
  const [medInstructions, setMedInstructions] = useState('');
  const [medCategory, setMedCategory] = useState('Pill');

  const handleAddPatientSubmit = () => {
    if (!newPatientName.trim() || !newPatientAge.trim() || !newPatientRelation.trim()) {
      Alert.alert("Error", "Please fill in Name, Age, and Relationship.");
      return;
    }
    addNewPatient({
      name: newPatientName,
      age: parseInt(newPatientAge) || 70,
      relation: newPatientRelation,
      phone: newPatientPhone || '+1 (555) 000-0000',
      primaryDoctor: newPatientDoctor || 'Dr. Sharma',
      conditionSummary: newPatientCondition || 'General Wellness'
    });
    setShowAddPatientModal(false);
    // Clear inputs
    setNewPatientName('');
    setNewPatientAge('');
    setNewPatientRelation('');
    setNewPatientPhone('');
    setNewPatientDoctor('');
    setNewPatientCondition('');
  };

  const handleAddMedSubmit = () => {
    if (!medName.trim() || !medDosage.trim() || !medTimeSlots.trim()) {
      Alert.alert("Error", "Please fill in Medicine Name, Dosage, and Time Slots.");
      return;
    }
    addMedicine({
      name: medName,
      dosage: medDosage,
      frequency: medFrequency,
      timeSlots: medTimeSlots,
      stock: parseInt(medStock) || 30,
      instructions: medInstructions,
      category: medCategory,
      prescribedBy: 'Dr. Sharma',
      language: 'English'
    });
    setShowAddMedModal(false);
    // Clear inputs
    setMedName('');
    setMedDosage('');
    setMedTimeSlots('08:00');
    setMedStock('30');
    setMedInstructions('');
  };

  const handleCheckOverdue = () => {
    runOverdueCheck();
    Alert.alert("Overdue Scan Completed", "Checked all scheduled doses. Caregiver escalations triggered for missed medications.");
  };

  return (
    <SafeAreaView style={styles.container}>
      <LanguagePicker />
      
      {/* Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSubtitle}>Caregiver Portal</Text>
          <Text style={styles.headerTitle}>{loggedInUser}</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.roleBtn} onPress={() => { setRole('PATIENT'); speak("Switched to Patient view."); }}>
            <Text style={styles.roleBtnText}>Patient View</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
            <LogOut size={18} color="#E53E3E" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Patient Selection Bar */}
        <Text style={styles.sectionHeader}>Select Senior Patient</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.patientScroll}>
          {managedPatients.map(p => {
            const isSelected = selectedPatient?.id === p.id;
            return (
              <TouchableOpacity
                key={p.id}
                style={[styles.patientPill, isSelected && styles.patientPillSelected]}
                onPress={() => setSelectedPatient(p)}
              >
                <Heart size={16} color={isSelected ? "#FFFFFF" : "#3182CE"} fill={isSelected ? "#FFFFFF" : "transparent"} style={{ marginRight: 6 }} />
                <Text style={[styles.patientPillText, isSelected && styles.patientPillTextSelected]}>
                  {p.name} ({p.relation})
                </Text>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity style={styles.addPatientPill} onPress={() => setShowAddPatientModal(true)}>
            <Plus size={16} color="#4A5568" style={{ marginRight: 4 }} />
            <Text style={styles.addPatientText}>Add Senior</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Selected Patient Details Card */}
        {selectedPatient && (
          <View style={styles.patientCard}>
            <View style={styles.patientCardHeader}>
              <Text style={styles.patientCardName}>{selectedPatient.name}</Text>
              <View style={styles.adherenceBadge}>
                <Text style={styles.adherenceText}>{selectedPatient.adherencePercentage}% Adherence</Text>
              </View>
            </View>
            <Text style={styles.patientDetail}>Age: {selectedPatient.age} years • Phone: {selectedPatient.phone}</Text>
            <Text style={styles.patientDetail}>Doctor: {selectedPatient.primaryDoctor}</Text>
            <Text style={styles.patientDetail}>Condition: <Text style={{ fontWeight: '700', color: '#2B6CB0' }}>{selectedPatient.conditionSummary}</Text></Text>
          </View>
        )}

        {/* Core Actions Grid */}
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Scanner')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#EBF8FF' }]}>
              <Scan size={24} color="#3182CE" />
            </View>
            <Text style={styles.actionCardTitle}>OCR Scanner</Text>
            <Text style={styles.actionCardDesc}>Scan prescription photo using Gemini AI</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={() => setShowAddMedModal(true)}>
            <View style={[styles.actionIconBox, { backgroundColor: '#E6FFFA' }]}>
              <Plus size={24} color="#319795" />
            </View>
            <Text style={styles.actionCardTitle}>Add Medicine</Text>
            <Text style={styles.actionCardDesc}>Add prescription manual details</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.overdueBtn} onPress={handleCheckOverdue}>
          <ShieldAlert size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={styles.overdueBtnText}>Scan for Missed/Overdue Doses</Text>
        </TouchableOpacity>

        {/* Active Alerts List */}
        <Text style={styles.sectionHeader}>Adherence Alerts & Escalations</Text>
        {alerts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No missed dose alerts generated.</Text>
          </View>
        ) : (
          alerts.map(a => (
            <View key={a.id} style={styles.alertCard}>
              <AlertCircle size={20} color="#E53E3E" style={{ marginRight: 10, marginTop: 2 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.alertMsg}>{a.message}</Text>
                <Text style={styles.alertTime}>Triggered: {new Date(a.alertTimeMillis).toLocaleString()}</Text>
              </View>
            </View>
          ))
        )}

        {/* Active Medications List */}
        <Text style={styles.sectionHeader}>Active Medications ({medicines.length})</Text>
        {medicines.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No active medications listed.</Text>
          </View>
        ) : (
          medicines.map(m => {
            const isLowStock = m.currentStock <= 5;
            return (
              <View key={m.id} style={styles.medCard}>
                <View style={styles.medHeader}>
                  <Text style={styles.medName}>{m.name}</Text>
                  <View style={[styles.stockBadge, isLowStock ? styles.stockLow : styles.stockNormal]}>
                    <Text style={[styles.stockText, isLowStock && styles.stockTextLow]}>
                      Stock: {m.currentStock} / {m.initialStock}
                    </Text>
                  </View>
                </View>
                <Text style={styles.medDetail}>Dosage: {m.dosage} • Frequency: {m.frequency} ({m.timeSlots})</Text>
                <Text style={styles.medDetail}>Instructions: {m.instructions}</Text>
                <Text style={styles.medDetail}>Doctor: {m.prescribedBy}</Text>
                
                <View style={styles.medActions}>
                  <TouchableOpacity style={styles.refillBtn} onPress={() => refillStock(m.id, 10)}>
                    <BatteryCharging size={16} color="#2B6CB0" style={{ marginRight: 4 }} />
                    <Text style={styles.refillBtnText}>Refill +10 pills</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}

        {/* Health Check-in logs */}
        <Text style={styles.sectionHeader}>Health Check-in Logs</Text>
        {healthLogs.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No health check-ins logged.</Text>
          </View>
        ) : (
          healthLogs.map(l => {
            const isSevere = l.severityGrade.toLowerCase().includes('severe');
            const isModerate = l.severityGrade.toLowerCase().includes('moderate');
            return (
              <View key={l.id} style={[styles.logCard, isSevere && styles.logSevere, isModerate && styles.logModerate]}>
                <View style={styles.logHeader}>
                  <Text style={styles.logPatient}>{l.patientName}</Text>
                  <TouchableOpacity onPress={() => deleteHealthLog(l.id)}>
                    <Trash2 size={16} color="#A0AEC0" />
                  </TouchableOpacity>
                </View>
                <Text style={styles.logTime}>Logged: {new Date(l.timestampMillis).toLocaleString()}</Text>
                <Text style={styles.logSymptom}>Symptom: "{l.symptomDescription}"</Text>
                <Text style={styles.logSentiment}>Detected Tone: {l.detectedSentiment} (Pain: {l.painLevel}/10)</Text>
                <View style={styles.logAiBox}>
                  <Text style={styles.logAiSummary}>AI Summary: {l.aiSummary}</Text>
                  <Text style={styles.logActions}>Caregiver Action: {l.recommendedActions}</Text>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Add Senior Patient Modal */}
      <Modal visible={showAddPatientModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Senior Patient Profile</Text>
            
            <Text style={styles.modalLabel}>Name</Text>
            <TextInput style={styles.modalInput} value={newPatientName} onChangeText={setNewPatientName} placeholder="Ramesh Sharma" placeholderTextColor="#A0AEC0" />

            <Text style={styles.modalLabel}>Age</Text>
            <TextInput style={styles.modalInput} value={newPatientAge} onChangeText={setNewPatientAge} placeholder="72" placeholderTextColor="#A0AEC0" keyboardType="numeric" />

            <Text style={styles.modalLabel}>Relationship</Text>
            <TextInput style={styles.modalInput} value={newPatientRelation} onChangeText={setNewPatientRelation} placeholder="Father" placeholderTextColor="#A0AEC0" />

            <Text style={styles.modalLabel}>Phone Number</Text>
            <TextInput style={styles.modalInput} value={newPatientPhone} onChangeText={setNewPatientPhone} placeholder="+1 (555) 019-2831" placeholderTextColor="#A0AEC0" />

            <Text style={styles.modalLabel}>Primary Physician</Text>
            <TextInput style={styles.modalInput} value={newPatientDoctor} onChangeText={setNewPatientDoctor} placeholder="Dr. A. K. Mehta" placeholderTextColor="#A0AEC0" />

            <Text style={styles.modalLabel}>Primary Condition</Text>
            <TextInput style={styles.modalInput} value={newPatientCondition} onChangeText={setNewPatientCondition} placeholder="Hypertension & Type-2 Diabetes" placeholderTextColor="#A0AEC0" />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowAddPatientModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmit} onPress={handleAddPatientSubmit}>
                <Text style={styles.modalSubmitText}>Save Profile</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Manual Medicine Modal */}
      <Modal visible={showAddMedModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Medicine Details</Text>
            
            <Text style={styles.modalLabel}>Medicine Name</Text>
            <TextInput style={styles.modalInput} value={medName} onChangeText={setMedName} placeholder="Amlodipine" placeholderTextColor="#A0AEC0" />

            <Text style={styles.modalLabel}>Dosage Strength</Text>
            <TextInput style={styles.modalInput} value={medDosage} onChangeText={setMedDosage} placeholder="5 mg" placeholderTextColor="#A0AEC0" />

            <Text style={styles.modalLabel}>Frequency</Text>
            <View style={styles.freqRow}>
              {['Once Daily', 'Twice Daily', 'Three Times Daily'].map(f => (
                <TouchableOpacity
                  key={f}
                  style={[styles.freqBtn, medFrequency === f && styles.freqBtnSel]}
                  onPress={() => setMedFrequency(f)}
                >
                  <Text style={[styles.freqText, medFrequency === f && styles.freqTextSel]}>{f}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.modalLabel}>Time Slots (comma-separated HH:MM)</Text>
            <TextInput style={styles.modalInput} value={medTimeSlots} onChangeText={setMedTimeSlots} placeholder="08:00,20:00" placeholderTextColor="#A0AEC0" />

            <Text style={styles.modalLabel}>Initial Stock Count</Text>
            <TextInput style={styles.modalInput} value={medStock} onChangeText={setMedStock} placeholder="30" placeholderTextColor="#A0AEC0" keyboardType="numeric" />

            <Text style={styles.modalLabel}>Senior Instructions</Text>
            <TextInput style={styles.modalInput} value={medInstructions} onChangeText={setMedInstructions} placeholder="Take with water after breakfast" placeholderTextColor="#A0AEC0" />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowAddMedModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalSubmit, { backgroundColor: '#319795' }]} onPress={handleAddMedSubmit}>
                <Text style={styles.modalSubmitText}>Save Medicine</Text>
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
  headerSubtitle: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#2D3748',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roleBtn: {
    backgroundColor: '#EBF8FF',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 10,
  },
  roleBtnText: {
    color: '#3182CE',
    fontSize: 13,
    fontWeight: '600',
  },
  logoutBtn: {
    padding: 8,
    backgroundColor: '#FFF5F5',
    borderRadius: 8,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '800',
    color: '#4A5568',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 18,
    marginBottom: 10,
  },
  patientScroll: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  patientPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  patientPillSelected: {
    backgroundColor: '#3182CE',
    borderColor: '#3182CE',
  },
  patientPillText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
  },
  patientPillTextSelected: {
    color: '#FFFFFF',
  },
  addPatientPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#EDF2F7',
    borderRadius: 20,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#718096',
  },
  addPatientText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
  },
  patientCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#3182CE',
  },
  patientCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  patientCardName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2D3748',
  },
  adherenceBadge: {
    backgroundColor: '#E6FFFA',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  adherenceText: {
    fontSize: 12,
    color: '#319795',
    fontWeight: '700',
  },
  patientDetail: {
    fontSize: 14,
    color: '#4A5568',
    marginBottom: 4,
  },
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  actionCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  actionIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2D3748',
  },
  actionCardDesc: {
    fontSize: 11,
    color: '#718096',
    marginTop: 4,
  },
  overdueBtn: {
    flexDirection: 'row',
    backgroundColor: '#E53E3E',
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#E53E3E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  overdueBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#718096',
  },
  alertCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#FED7D7',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  alertMsg: {
    fontSize: 14,
    color: '#C53030',
    fontWeight: '600',
    lineHeight: 18,
  },
  alertTime: {
    fontSize: 11,
    color: '#E53E3E',
    marginTop: 4,
  },
  medCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  medHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  medName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#2D3748',
  },
  stockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  stockLow: {
    backgroundColor: '#FFF5F5',
  },
  stockNormal: {
    backgroundColor: '#EDF2F7',
  },
  stockText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4A5568',
  },
  stockTextLow: {
    color: '#E53E3E',
    fontWeight: '700',
  },
  medDetail: {
    fontSize: 13,
    color: '#4A5568',
    marginBottom: 3,
  },
  medActions: {
    flexDirection: 'row',
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    paddingTop: 10,
  },
  refillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#EBF8FF',
  },
  refillBtnText: {
    fontSize: 13,
    color: '#2B6CB0',
    fontWeight: '600',
  },
  logCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#4A5568',
  },
  logSevere: {
    borderLeftColor: '#E53E3E',
  },
  logModerate: {
    borderLeftColor: '#DD6B20',
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logPatient: {
    fontSize: 15,
    fontWeight: '800',
    color: '#2D3748',
  },
  logTime: {
    fontSize: 11,
    color: '#718096',
    marginTop: 2,
  },
  logSymptom: {
    fontSize: 14,
    color: '#2D3748',
    fontWeight: '500',
    fontStyle: 'italic',
    marginTop: 8,
  },
  logSentiment: {
    fontSize: 12,
    color: '#4A5568',
    fontWeight: '600',
    marginTop: 4,
  },
  logAiBox: {
    backgroundColor: '#F7FAFC',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
  },
  logAiSummary: {
    fontSize: 13,
    color: '#2D3748',
    lineHeight: 18,
  },
  logActions: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2B6CB0',
    marginTop: 6,
    lineHeight: 18,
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
    marginBottom: 16,
    textAlign: 'center',
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4A5568',
    marginBottom: 4,
    marginTop: 8,
  },
  modalInput: {
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E0',
    paddingHorizontal: 10,
    fontSize: 14,
    color: '#2D3748',
    backgroundColor: '#F7FAFC',
    marginBottom: 8,
  },
  freqRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
  },
  freqBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#EDF2F7',
    marginHorizontal: 3,
    alignItems: 'center',
  },
  freqBtnSel: {
    backgroundColor: '#319795',
  },
  freqText: {
    fontSize: 12,
    color: '#4A5568',
    fontWeight: '600',
  },
  freqTextSel: {
    color: '#FFFFFF',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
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
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalSubmitText: {
    fontSize: 15,
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
