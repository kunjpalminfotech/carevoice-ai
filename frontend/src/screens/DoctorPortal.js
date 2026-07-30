import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { useApp } from '../../App';
import { LogOut, ChevronRight, Check, AlertCircle, ArrowLeft, ShieldAlert, Award } from 'lucide-react-native';
import LanguagePicker from '../components/LanguagePicker';

export default function DoctorPortal() {
  const {
    loggedInUser,
    managedPatients,
    selectedPatient,
    setSelectedPatient,
    medicines,
    alerts,
    healthLogs,
    logout,
    speak,
    setRole
  } = useApp();

  const [activeTab, setActiveTab] = useState('MEDS'); // MEDS, ALERTS, LOGS

  return (
    <SafeAreaView style={styles.container}>
      <LanguagePicker />
      
      {/* Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSubtitle}>Doctor Dashboard</Text>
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
        {/* Compliance Summary Title */}
        <Text style={styles.sectionHeader}>Adherence Compliance List</Text>
        
        {/* Patient Compliance List */}
        {managedPatients.map(p => {
          const isSelected = selectedPatient?.id === p.id;
          const adherence = p.adherencePercentage;
          const isHighAdherence = adherence >= 90;
          
          return (
            <TouchableOpacity
              key={p.id}
              style={[styles.patientRow, isSelected && styles.patientRowSelected]}
              onPress={() => setSelectedPatient(p)}
              activeOpacity={0.7}
            >
              <View style={styles.patientInfo}>
                <Text style={styles.patientName}>{p.name}</Text>
                <Text style={styles.patientCondition}>{p.conditionSummary}</Text>
              </View>
              <View style={styles.adherenceContainer}>
                <View style={[styles.adherenceBadge, { backgroundColor: isHighAdherence ? '#E6FFFA' : '#FFF5F5' }]}>
                  <Text style={[styles.adherenceText, { color: isHighAdherence ? '#319795' : '#E53E3E' }]}>
                    {adherence}% Adherent
                  </Text>
                </View>
                {adherence === 100 && (
                  <Award size={18} color="#D69E2E" style={{ marginLeft: 6 }} />
                )}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Selected Patient Clinical Details */}
        {selectedPatient && (
          <View style={styles.clinicalCard}>
            <Text style={styles.clinicalHeader}>Clinical Adherence File</Text>
            <Text style={styles.clinicalName}>{selectedPatient.name} (Age {selectedPatient.age})</Text>
            
            <View style={styles.doctorNotesBox}>
              <Text style={styles.notesTitle}>Clinical Baseline Conditions:</Text>
              <Text style={styles.notesText}>{selectedPatient.conditionSummary}</Text>
              <Text style={styles.notesSubText}>Primary Caregiver: Rajesh Sharma • Phone: {selectedPatient.phone}</Text>
            </View>

            {/* Navigation Tabs */}
            <View style={styles.tabsRow}>
              {[
                { key: 'MEDS', label: 'Medications' },
                { key: 'ALERTS', label: 'Missed Alerts' },
                { key: 'LOGS', label: 'Check-in Logs' }
              ].map(tab => (
                <TouchableOpacity
                  key={tab.key}
                  style={[styles.tabBtn, activeTab === tab.key && styles.tabBtnActive]}
                  onPress={() => setActiveTab(tab.key)}
                >
                  <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Tab Contents */}
            {activeTab === 'MEDS' && (
              <View style={styles.tabContent}>
                {medicines.map(m => (
                  <View key={m.id} style={styles.medItem}>
                    <Text style={styles.medItemName}>{m.name} ({m.dosage})</Text>
                    <Text style={styles.medItemDetail}>{m.frequency} at [{m.timeSlots}] • Prescribed by {m.prescribedBy}</Text>
                    <Text style={styles.medItemInst}>Instructions: {m.instructions}</Text>
                  </View>
                ))}
              </View>
            )}

            {activeTab === 'ALERTS' && (
              <View style={styles.tabContent}>
                {alerts.length === 0 ? (
                  <Text style={styles.emptyText}>No missed dose alerts in records.</Text>
                ) : (
                  alerts.map(a => (
                    <View key={a.id} style={styles.alertItem}>
                      <ShieldAlert size={16} color="#E53E3E" style={{ marginRight: 6 }} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.alertText}>{a.message}</Text>
                        <Text style={styles.alertDate}>{new Date(a.alertTimeMillis).toLocaleString()}</Text>
                      </View>
                    </View>
                  ))
                )}
              </View>
            )}

            {activeTab === 'LOGS' && (
              <View style={styles.tabContent}>
                {healthLogs.length === 0 ? (
                  <Text style={styles.emptyText}>No check-ins logged.</Text>
                ) : (
                  healthLogs.map(l => (
                    <View key={l.id} style={styles.logItem}>
                      <View style={styles.logItemHeader}>
                        <Text style={styles.logTime}>{new Date(l.timestampMillis).toLocaleDateString()} Check-in</Text>
                        <Text style={[
                          styles.severityText,
                          l.severityGrade.toLowerCase().includes('severe') && { color: '#E53E3E' }
                        ]}>
                          {l.severityGrade}
                        </Text>
                      </View>
                      <Text style={styles.logSymptom}>"Symptom: {l.symptomDescription}"</Text>
                      <Text style={styles.logDetail}>Sentiment: {l.detectedSentiment} • Pain: {l.painLevel}/10</Text>
                      <Text style={styles.logSummary}>AI Clinical Summary: {l.aiSummary}</Text>
                    </View>
                  ))
                )}
              </View>
            )}
          </View>
        )}
      </ScrollView>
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
    backgroundColor: '#FAF5FF',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#D6BCFA',
  },
  roleBtnText: {
    color: '#805AD5',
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
    fontSize: 14,
    fontWeight: '800',
    color: '#718096',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
    marginTop: 8,
  },
  patientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  patientRowSelected: {
    borderColor: '#805AD5',
    borderWidth: 2,
    backgroundColor: '#FAF5FF',
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3748',
  },
  patientCondition: {
    fontSize: 12,
    color: '#718096',
    marginTop: 2,
  },
  adherenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adherenceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  adherenceText: {
    fontSize: 12,
    fontWeight: '700',
  },
  clinicalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  clinicalHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: '#805AD5',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  clinicalName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2D3748',
    marginBottom: 16,
  },
  doctorNotesBox: {
    backgroundColor: '#F7FAFC',
    borderRadius: 10,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: '#805AD5',
    marginBottom: 16,
  },
  notesTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4A5568',
  },
  notesText: {
    fontSize: 14,
    color: '#2D3748',
    marginTop: 4,
  },
  notesSubText: {
    fontSize: 11,
    color: '#718096',
    marginTop: 6,
  },
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  tabBtnActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#805AD5',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#718096',
  },
  tabTextActive: {
    color: '#805AD5',
    fontWeight: '700',
  },
  tabContent: {
    paddingVertical: 4,
  },
  medItem: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  medItemName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2D3748',
  },
  medItemDetail: {
    fontSize: 12,
    color: '#718096',
    marginTop: 2,
  },
  medItemInst: {
    fontSize: 12,
    color: '#4A5568',
    fontStyle: 'italic',
    marginTop: 4,
  },
  emptyText: {
    fontSize: 13,
    color: '#718096',
    textAlign: 'center',
    paddingVertical: 12,
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFF5F5',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  alertText: {
    fontSize: 13,
    color: '#C53030',
  },
  alertDate: {
    fontSize: 10,
    color: '#E53E3E',
    marginTop: 2,
  },
  logItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
    paddingVertical: 10,
  },
  logItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  logTime: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4A5568',
  },
  severityText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#319795',
  },
  logSymptom: {
    fontSize: 13,
    color: '#2D3748',
    fontStyle: 'italic',
    marginTop: 4,
  },
  logDetail: {
    fontSize: 12,
    color: '#718096',
    marginTop: 2,
  },
  logSummary: {
    fontSize: 12,
    color: '#2B6CB0',
    marginTop: 4,
    lineHeight: 16,
  },
});
