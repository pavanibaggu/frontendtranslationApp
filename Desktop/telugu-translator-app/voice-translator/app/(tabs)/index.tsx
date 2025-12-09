import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import Voice from "@react-native-voice/voice";
import * as Speech from "expo-speech";
import axios from "axios";
import { Picker } from "@react-native-picker/picker";
import { BACKEND_URL } from '@env';
console.log("Backend URL:", BACKEND_URL);

const languages = [
  { code: "auto", label: "Auto Detect" },
  { code: "en", label: "English" },
  { code: "te", label: "Telugu" },
  { code: "hi", label: "Hindi" },
  { code: "ta", label: "Tamil" },
  { code: "kn", label: "Kannada" },
  { code: "ml", label: "Malayalam" },
  { code: "de", label: "German" },
  { code: "fr", label: "French" },
  { code: "es", label: "Spanish" },
];

export default function App() {
  const [text, setText] = useState("");
  const [translated, setTranslated] = useState("");
  const [fromLang, setFromLang] = useState("auto");
  const [toLang, setToLang] = useState("te");
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    Voice.onSpeechResults = (event) => {
      const spokenText = event.value[0];
      setText(spokenText);
      handleTranslate(spokenText);
    };
    Voice.onSpeechError = (err) => {
      console.log("Speech Error:", err);
      setIsListening(false);
    };
    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  const languageMap = {
    en: "en-US",
    te: "te-IN",
    hi: "hi-IN",
    ta: "ta-IN",
    kn: "kn-IN",
    ml: "ml-IN",
    de: "de-DE",
    fr: "fr-FR",
    es: "es-ES",
  };

  const startListening = async () => {
    try {
      setIsListening(true);
      await Voice.start(languageMap[fromLang] || "en-US");
    } catch (err) {
      console.log(err);
      setIsListening(false);
    }
  };

  const stopListening = async () => {
    setIsListening(false);
    await Voice.stop();
  };

  const speak = (msg) => {
    Speech.stop();
    Speech.speak(msg, {
      language: languageMap[toLang] || "en-US",
    });
  };

  const handleTranslate = async (inputText) => {
    if (!inputText.trim()) return;
    try {
      const res = await axios.post(`${BACKEND_URL}/translate`, {
        text: inputText,
        from: fromLang,
        to: toLang,
      });
      setTranslated(res.data.translated);
      speak(res.data.translated);
    } catch (err) {
      console.log(err.response?.data || err.message);
      Alert.alert("Error", "Translation server not reachable.");
    }
  };

  const swapLanguages = () => {
    const temp = fromLang;
    setFromLang(toLang);
    setToLang(temp);
    setText(translated);
    setTranslated("");
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🌍 Universal AI Translator</Text>

      {/* Language controls */}
      <View style={styles.row}>
        <View style={styles.block}>
          <Text>From:</Text>
          <Picker selectedValue={fromLang} onValueChange={setFromLang}>
            {languages.map((item) => (
              <Picker.Item key={item.code} label={item.label} value={item.code} />
            ))}
          </Picker>
        </View>

        <TouchableOpacity style={styles.swap} onPress={swapLanguages}>
          <Text style={{ fontSize: 22 }}>⇆</Text>
        </TouchableOpacity>

        <View style={styles.block}>
          <Text>To:</Text>
          <Picker selectedValue={toLang} onValueChange={setToLang}>
            {languages.map((item) => (
              <Picker.Item key={item.code} label={item.label} value={item.code} />
            ))}
          </Picker>
        </View>
      </View>

      {/* Text input */}
      <TextInput
        style={styles.input}
        placeholder="Type or speak..."
        value={text}
        onChangeText={setText}
        multiline
      />

      {/* Voice button */}
      <TouchableOpacity
        style={styles.micButton}
        onPress={isListening ? stopListening : startListening}
      >
        <Text style={styles.micText}>{isListening ? "🎙 Stop" : "🎤 Speak"}</Text>
      </TouchableOpacity>

      {/* Translate Button */}
      <TouchableOpacity style={styles.translateBtn} onPress={() => handleTranslate(text)}>
        <Text style={styles.btnText}>⚡ Translate</Text>
      </TouchableOpacity>

      {/* Output */}
      <Text style={styles.outputTitle}>Output:</Text>
      <View style={styles.output}>
        <Text style={{ fontSize: 18 }}>{translated || "..."}</Text>
      </View>

      {/* Play Speech */}
      <TouchableOpacity
        style={styles.playButton}
        disabled={!translated}
        onPress={() => speak(translated)}
      >
        <Text style={styles.btnText}>🔊 Play Output</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// ------------------ STYLES ------------------------
const styles = StyleSheet.create({
  container: { padding: 20, marginTop: 20 },
  title: { fontSize: 26, fontWeight: "bold", textAlign: "center", marginBottom: 20 },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  block: { flex: 1, backgroundColor: "#fff", borderRadius: 10, padding: 5, elevation: 3 },
  swap: { marginHorizontal: 10, backgroundColor: "#ddd", padding: 10, borderRadius: 10 },
  input: { backgroundColor: "#fff", borderRadius: 12, padding: 10, minHeight: 120, marginTop: 10 },
  micButton: { backgroundColor: "#FF5722", padding: 15, marginTop: 15, borderRadius: 12 },
  micText: { textAlign: "center", color: "#fff", fontSize: 18, fontWeight: "bold" },
  translateBtn: { backgroundColor: "#007AFF", padding: 15, borderRadius: 12, marginTop: 20 },
  btnText: { color: "#fff", textAlign: "center", fontSize: 18, fontWeight: "bold" },
  outputTitle: { marginTop: 20, fontSize: 20, fontWeight: "bold" },
  output: { backgroundColor: "#E8F3FF", padding: 10, borderRadius: 10, minHeight: 120, marginTop: 10 },
  playButton: { backgroundColor: "green", padding: 15, marginTop: 20, borderRadius: 12 },
});
