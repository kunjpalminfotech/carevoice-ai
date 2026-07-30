import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, SafeAreaView, ActivityIndicator, Alert, TextInput } from 'react-native';
import { useApp } from '../../App';
import { ArrowLeft, Image as ImageIcon, Camera, Mic, Check, AlertTriangle, FileText, Volume2 } from 'lucide-react-native';

export default function PrescriptionScanner({ navigation }) {
  const { addMedicine, speak, API_URL } = useApp();

  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [ocrResults, setOcrResults] = useState(null);
  const [dictationText, setDictationText] = useState('');
  const [showDictationInput, setShowDictationInput] = useState(false);

  // Simulate scanning a photo
  const handleScanPhoto = async (demoPreset = 'general') => {
    setLoading(true);
    setOcrResults(null);
    setStatusText("Uploading prescription image to Gemini AI...");
    speak("Scanning prescription photo with Gemini AI...");

    try {
      // We will make a POST to the backend with a dummy base64 string or trigger the backend's default simulation
      const response = await fetch(`${API_URL}/gemini/parse-prescription`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: 'DUMMY_IMAGE_DATA_BASE64',
          mimeType: 'image/jpeg'
        })
      });

      if (response.ok) {
        const parsedItems = await response.json();
        setOcrResults(parsedItems);
        setStatusText(`Successfully parsed ${parsedItems.length} items!`);
        speak(`Found ${parsedItems.length} medication items. Ready for approval.`);
      } else {
        throw new Error("OCR parsing failed");
      }
    } catch (err) {
      console.warn(err);
      // Fallback
      const fallbackItems = [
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
      setOcrResults(fallbackItems);
      setStatusText("Offline/Simulated: Parsed 2 items successfully.");
      speak("Parsed prescription details successfully.");
    } finally {
      setLoading(false);
    }
  };

  const handleDictationSubmit = async () => {
    if (!dictationText.trim()) {
      Alert.alert("Error", "Please speak or type a prescription.");
      return;
    }
    setLoading(true);
    setOcrResults(null);
    setStatusText("Processing voice dictation with Gemini AI...");
    speak("Processing spoken prescription...");

    try {
      const response = await fetch(`${API_URL}/gemini/parse-dictation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ spokenText: dictationText })
      });

      if (response.ok) {
        const parsedItems = await response.json();
        setOcrResults(parsedItems);
        setStatusText("Dictation parsed successfully!");
        speak("Parsed medication details from your dictation.");
      } else {
        throw new Error("Dictation parsing failed");
      }
    } catch (err) {
      console.warn(err);
      // Fallback heuristics
      const name = dictationText.split(" ")[0] || "Dictated Med";
      const fallbackItem = {
        name: name.charAt(0).toUpperCase() + name.slice(1),
        dosage: "1 Tablet",
        frequency: "Once Daily",
        timeSlots: "08:00",
        stock: 30,
        instructions: `Voice dictation: ${dictationText}`,
        category: "Pill"
      };
      setOcrResults([fallbackItem]);
      setStatusText("Offline/Simulated: Parsed dictation text.");
    } finally {
      setLoading(false);
      setShowDictationInput(false);
    }
  };

  const handleApproveMed = (item) => {
    addMedicine(item);
    // Remove approved item from results list
    setOcrResults(prev => {
      const filtered = prev.filter(x => x.name !== item.name);
      return filtered.length > 0 ? filtered : null;
    });
    Alert.alert("Approved", `${item.name} has been added to the senior's schedule.`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#4A5568" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI Prescription Scanner</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Main description banner */}
        <View style={styles.banner}>
          <FileText size={32} color="#3182CE" />
          <Text style={styles.bannerText}>
            Use Gemini AI to extract medications directly from prescription images or doctor dictations.
          </Text>
        </View>

        {/* Scan / Input selector cards */}
        <View style={styles.scanActions}>
          <TouchableOpacity style={styles.scanCard} onPress={() => handleScanPhoto()}>
            <Camera size={32} color="#4A5568" style={{ marginBottom: 8 }} />
            <Text style={styles.scanCardText}>Take Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.scanCard} onPress={() => handleScanPhoto()}>
            <ImageIcon size={32} color="#4A5568" style={{ marginBottom: 8 }} />
            <Text style={styles.scanCardText}>Upload Image</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.scanCard, showDictationInput && styles.scanCardActive]} 
            onPress={() => setShowDictationInput(!showDictationInput)}
          >
            <Mic size={32} color="#4A5568" style={{ marginBottom: 8 }} />
            <Text style={styles.scanCardText}>Voice Dictation</Text>
          </TouchableOpacity>
        </View>

        {/* Voice Dictation input panel */}
        {showDictationInput && (
          <View style={styles.dictationBox}>
            <Text style={styles.dictationLabel}>Type/Simulate Doctor Dictation:</Text>
            <TextInput
              style={styles.dictationInput}
              multiline
              numberOfLines={3}
              placeholder="e.g. Give Rajesh Paracetamol 500mg twice daily after breakfast and dinner. Set stock to 20 pills."
              placeholderTextColor="#A0AEC0"
              value={dictationText}
              onChangeText={setDictationText}
            />
            <View style={styles.dictationActions}>
              <TouchableOpacity 
                style={styles.dictationSubmit}
                onPress={handleDictationSubmit}
              >
                <Text style={styles.dictationSubmitText}>Analyze Dictation</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Loading Spinner */}
        {loading && (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#3182CE" />
            <Text style={styles.loaderText}>{statusText}</Text>
          </View>
        )}

        {/* OCR Result Lists */}
        {ocrResults && (
          <View style={styles.resultsContainer}>
            <Text style={styles.resultsHeader}>Gemini Extracted Medications</Text>
            <Text style={styles.resultsSubtitle}>Please verify details before saving to schedule:</Text>

            {ocrResults.map((item, idx) => (
              <View key={idx} style={styles.resultCard}>
                <View style={styles.resultDetails}>
                  <Text style={styles.resultName}>{item.name}</Text>
                  <Text style={styles.resultDosage}>Dosage: {item.dosage} • Category: {item.category}</Text>
                  <Text style={styles.resultFreq}>Frequency: {item.frequency} ({item.timeSlots})</Text>
                  <Text style={styles.resultInst}>Instructions: {item.instructions}</Text>
                  <Text style={styles.resultStock}>Quantity Stocked: {item.stock} pills</Text>
                </View>

                <TouchableOpacity 
                  style={styles.approveBtn}
                  onPress={() => handleApproveMed(item)}
                >
                  <Check size={18} color="#FFFFFF" style={{ marginRight: 4 }} />
                  <Text style={styles.approveBtnText}>Approve & Save</Text>
                </TouchableOpacity>
              </View>
            ))}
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
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backBtn: {
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2D3748',
  },
  scrollContent: {
    padding: 16,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF8FF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  bannerText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: '#2B6CB0',
    lineHeight: 20,
    fontWeight: '500',
  },
  scanActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  scanCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1.5,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  scanCardActive: {
    borderColor: '#3182CE',
    backgroundColor: '#EBF8FF',
  },
  scanCardText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4A5568',
  },
  dictationBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  dictationLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 8,
  },
  dictationInput: {
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#CBD5E0',
    padding: 12,
    fontSize: 14,
    color: '#2D3748',
    backgroundColor: '#F7FAFC',
    textAlignVertical: 'top',
  },
  dictationActions: {
    alignItems: 'flex-end',
    marginTop: 10,
  },
  dictationSubmit: {
    backgroundColor: '#3182CE',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  dictationSubmitText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  loaderContainer: {
    padding: 30,
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 12,
    fontSize: 14,
    color: '#4A5568',
    fontWeight: '500',
  },
  resultsContainer: {
    marginTop: 10,
  },
  resultsHeader: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2D3748',
  },
  resultsSubtitle: {
    fontSize: 13,
    color: '#718096',
    marginBottom: 16,
    marginTop: 2,
  },
  resultCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#38A169',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  resultDetails: {
    marginBottom: 12,
  },
  resultName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#2D3748',
    marginBottom: 4,
  },
  resultDosage: {
    fontSize: 13,
    color: '#4A5568',
    fontWeight: '600',
  },
  resultFreq: {
    fontSize: 13,
    color: '#4A5568',
    marginTop: 2,
  },
  resultInst: {
    fontSize: 13,
    color: '#718096',
    fontStyle: 'italic',
    marginTop: 4,
  },
  resultStock: {
    fontSize: 13,
    color: '#2B6CB0',
    fontWeight: '600',
    marginTop: 4,
  },
  approveBtn: {
    flexDirection: 'row',
    backgroundColor: '#38A169',
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  approveBtnText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
