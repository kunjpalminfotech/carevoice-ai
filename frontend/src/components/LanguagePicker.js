import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useApp } from '../../App';
import { Globe } from 'lucide-react-native';

const LANGUAGES = [
  'English',
  'Hindi / हिंदी',
  'Gujarati / ગુજરાતી',
  'Spanish / Español',
  'French / Français',
  'German / Deutsch',
  'Marathi / मराठी',
  'Tamil / தமிழ்',
  'Telugu / తెలుగు'
];

export default function LanguagePicker() {
  const { language, setLanguage } = useApp();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Globe size={18} color="#4A5568" style={styles.icon} />
        <Text style={styles.title}>Preferred Language</Text>
      </View>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent}
      >
        {LANGUAGES.map((lang) => {
          const isSelected = language === lang;
          return (
            <TouchableOpacity
              key={lang}
              style={[styles.pill, isSelected && styles.pillSelected]}
              onPress={() => setLanguage(lang)}
              activeOpacity={0.7}
            >
              <Text style={[styles.pillText, isSelected && styles.pillTextSelected]}>
                {lang}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    backgroundColor: '#F7FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  icon: {
    marginRight: 6,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4A5568',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  scrollContent: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#EDF2F7',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pillSelected: {
    backgroundColor: '#3182CE',
    borderColor: '#3182CE',
    shadowColor: '#3182CE',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  pillText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#4A5568',
  },
  pillTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
