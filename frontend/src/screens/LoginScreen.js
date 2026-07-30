import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, TextInput, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useApp } from '../../App';
import { Heart, ChevronRight, User, Shield, Stethoscope } from 'lucide-react-native';
import LanguagePicker from '../components/LanguagePicker';

export default function LoginScreen() {
  const { login } = useApp();
  const [selectedRole, setSelectedRole] = useState('PATIENT');
  const [name, setName] = useState('');

  const handleLoginPress = () => {
    const defaultNames = {
      PATIENT: 'Ramesh Sharma',
      GUARDIAN: 'Rajesh Sharma',
      DOCTOR: 'Dr. A. K. Mehta'
    };
    const finalName = name.trim() || defaultNames[selectedRole];
    login(selectedRole, finalName);
  };

  const getRoleIcon = (roleName) => {
    switch (roleName) {
      case 'PATIENT': return <User size={24} color={selectedRole === 'PATIENT' ? '#FFFFFF' : '#4A5568'} />;
      case 'GUARDIAN': return <Shield size={24} color={selectedRole === 'GUARDIAN' ? '#FFFFFF' : '#4A5568'} />;
      case 'DOCTOR': return <Stethoscope size={24} color={selectedRole === 'DOCTOR' ? '#FFFFFF' : '#4A5568'} />;
      default: return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LanguagePicker />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.logoContainer}>
            <View style={styles.heartIcon}>
              <Heart size={44} color="#3182CE" fill="#3182CE" />
            </View>
            <Text style={styles.logoText}>CareVoice AI</Text>
            <Text style={styles.tagline}>Voice-First Senior Health Assistant</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Who is signing in?</Text>
            
            {/* Role Selectors */}
            {['PATIENT', 'GUARDIAN', 'DOCTOR'].map((r) => (
              <TouchableOpacity
                key={r}
                style={[
                  styles.roleCard, 
                  selectedRole === r && styles.roleCardSelected,
                  r === 'PATIENT' && selectedRole === r && styles.rolePatient,
                  r === 'GUARDIAN' && selectedRole === r && styles.roleGuardian,
                  r === 'DOCTOR' && selectedRole === r && styles.roleDoctor,
                ]}
                onPress={() => setSelectedRole(r)}
                activeOpacity={0.7}
              >
                <View style={[styles.iconBox, selectedRole === r && styles.iconBoxSelected]}>
                  {getRoleIcon(r)}
                </View>
                <View style={styles.roleTextContainer}>
                  <Text style={[styles.roleName, selectedRole === r && styles.roleTextSelected]}>
                    {r === 'PATIENT' ? 'Senior Patient' : r === 'GUARDIAN' ? 'Guardian / Caregiver' : 'Medical Doctor'}
                  </Text>
                  <Text style={[styles.roleDesc, selectedRole === r && styles.roleDescSelected]}>
                    {r === 'PATIENT' ? 'Voice controls, schedule lists & symptom checks' : 
                     r === 'GUARDIAN' ? 'Prescription scanning, stocks & active alerts' : 
                     'Patient adherence summaries & health tracking logs'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}

            <Text style={styles.inputLabel}>Your Name (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder={
                selectedRole === 'PATIENT' ? 'Ramesh Sharma' : 
                selectedRole === 'GUARDIAN' ? 'Rajesh Sharma' : 'Dr. A. K. Mehta'
              }
              placeholderTextColor="#A0AEC0"
              value={name}
              onChangeText={setName}
            />

            <TouchableOpacity 
              style={styles.loginButton} 
              onPress={handleLoginPress}
              activeOpacity={0.8}
            >
              <Text style={styles.loginButtonText}>Get Started</Text>
              <ChevronRight size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EDF2F7',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 20,
  },
  heartIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#EBF8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#3182CE',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  logoText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2D3748',
  },
  tagline: {
    fontSize: 15,
    color: '#718096',
    marginTop: 4,
    fontWeight: '500',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 16,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#F7FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  roleCardSelected: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  rolePatient: {
    borderColor: '#3182CE',
    backgroundColor: '#EBF8FF',
  },
  roleGuardian: {
    borderColor: '#319795',
    backgroundColor: '#E6FFFA',
  },
  roleDoctor: {
    borderColor: '#805AD5',
    backgroundColor: '#FAF5FF',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#EDF2F7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  iconBoxSelected: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  roleTextContainer: {
    flex: 1,
  },
  roleName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3748',
  },
  roleTextSelected: {
    color: '#1A202C',
  },
  roleDesc: {
    fontSize: 12,
    color: '#718096',
    marginTop: 2,
  },
  roleDescSelected: {
    color: '#4A5568',
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4A5568',
    marginTop: 16,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#CBD5E0',
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#2D3748',
    backgroundColor: '#F7FAFC',
    marginBottom: 20,
  },
  loginButton: {
    backgroundColor: '#3182CE',
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3182CE',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginRight: 6,
  },
});
