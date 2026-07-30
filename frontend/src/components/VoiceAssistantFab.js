import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Animated } from 'react-native';
import { Mic, MicOff } from 'lucide-react-native';

export default function VoiceAssistantFab({ isListening, onClick, statusMessage }) {
  const [pulse] = useState(new Animated.Value(1));

  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1.25,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulse, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulse.setValue(1);
    }
  }, [isListening]);

  return (
    <View style={styles.container}>
      {statusMessage && (
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{statusMessage}</Text>
        </View>
      )}
      
      <Animated.View style={[styles.pulseCircle, isListening && { transform: [{ scale: pulse }] }]} />
      
      <TouchableOpacity 
        style={[styles.fab, isListening ? styles.fabListening : styles.fabIdle]} 
        onPress={onClick}
        activeOpacity={0.85}
      >
        {isListening ? (
          <Mic size={36} color="#FFFFFF" />
        ) : (
          <Mic size={36} color="#FFFFFF" />
        )}
      </TouchableOpacity>
      <Text style={styles.helperText}>
        {isListening ? "Listening... Tap to Stop" : "Tap & Speak to CareVoice"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  bubble: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    marginBottom: 20,
    maxWidth: '85%',
  },
  bubbleText: {
    fontSize: 16,
    color: '#2D3748',
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 22,
  },
  fab: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 2,
  },
  fabIdle: {
    backgroundColor: '#3182CE',
  },
  fabListening: {
    backgroundColor: '#E53E3E',
  },
  pulseCircle: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(229, 62, 62, 0.25)',
    zIndex: 1,
  },
  helperText: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: '600',
    color: '#4A5568',
  },
});
