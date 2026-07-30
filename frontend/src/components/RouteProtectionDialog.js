import React, { useState } from 'react';
import { StyleSheet, View, Text, Modal, TouchableOpacity, TextInput } from 'react-native';
import { Lock, ShieldAlert } from 'lucide-react-native';

export default function RouteProtectionDialog({ visible, currentRole, attemptedRoute, onDismiss, onReauthenticate }) {
  const [selectedRole, setSelectedRole] = useState(currentRole);
  const [userName, setUserName] = useState('');

  const handleAuthenticate = () => {
    const finalName = userName.trim() || (selectedRole === 'PATIENT' ? 'Ramesh Sharma' : selectedRole === 'GUARDIAN' ? 'Rajesh Sharma' : 'Dr. Mehta');
    onReauthenticate(selectedRole, finalName);
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <View style={styles.iconContainer}>
            <ShieldAlert size={40} color="#E53E3E" />
          </View>
          
          <Text style={styles.title}>Access Restricted</Text>
          <Text style={styles.subtitle}>
            Your current active role ({currentRole}) does not have permission to access the requested route "{attemptedRoute}".
          </Text>

          <Text style={styles.label}>Switch Role to Authenticate:</Text>
          <View style={styles.rolesRow}>
            {['PATIENT', 'GUARDIAN', 'DOCTOR'].map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.roleButton, selectedRole === r && styles.roleButtonSelected]}
                onPress={() => setSelectedRole(r)}
                activeOpacity={0.7}
              >
                <Text style={[styles.roleButtonText, selectedRole === r && styles.roleButtonTextSelected]}>
                  {r}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>User Name:</Text>
          <TextInput
            style={styles.input}
            placeholder={
              selectedRole === 'PATIENT' ? 'Ramesh Sharma' : selectedRole === 'GUARDIAN' ? 'Rajesh Sharma' : 'Dr. Mehta'
            }
            placeholderTextColor="#A0AEC0"
            value={userName}
            onChangeText={setUserName}
          />

          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onDismiss}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.confirmBtn} onPress={handleAuthenticate}>
              <Lock size={16} color="#FFFFFF" style={styles.lockIcon} />
              <Text style={styles.confirmBtnText}>Reauthenticate</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialog: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    maxWidth: 380,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 10,
    alignItems: 'center',
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFF5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#718096',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  label: {
    alignSelf: 'flex-start',
    fontSize: 13,
    fontWeight: '600',
    color: '#4A5568',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  rolesRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  roleButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#EDF2F7',
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  roleButtonSelected: {
    backgroundColor: '#3182CE',
    borderColor: '#3182CE',
  },
  roleButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4A5568',
  },
  roleButtonTextSelected: {
    color: '#FFFFFF',
  },
  input: {
    width: '100%',
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E0',
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#2D3748',
    backgroundColor: '#F7FAFC',
    marginBottom: 24,
  },
  actionsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    marginRight: 8,
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#718096',
  },
  confirmBtn: {
    flex: 1.5,
    backgroundColor: '#E53E3E',
    paddingVertical: 12,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    shadowColor: '#E53E3E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  confirmBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  lockIcon: {
    marginRight: 6,
  },
});
