import { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./App.css";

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

function App() {
  const [text, setText] = useState("");
  const [output, setOutput] = useState("");
  const [fromLang, setFromLang] = useState("auto");
  const [toLang, setToLang] = useState("te");
  const recognitionRef = useRef(null);
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    window.speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();
  }, []);

  const voiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Browser doesn't support mic!");

    const recognition = new SpeechRecognition();
    recognition.lang = fromLang === "auto" ? "en-IN" : `${fromLang}-IN`;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      const spoken = event.results[0][0].transcript;
      setText(spoken);
      translateInstant(spoken);
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  const speakOutput = (txt) => {
    if (!txt) return;
    const utterance = new SpeechSynthesisUtterance(txt);
    const voice = voices.find(v => v.lang.includes(toLang)) || voices[0];
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  };

  const translateInstant = async (inputText) => {
    if (!inputText.trim()) return;
    try {
      const res = await axios.post("http://localhost:5000/translate", {
        text: inputText,
        from: fromLang,
        to: toLang
      });
      setOutput(res.data.translated);
      speakOutput(res.data.translated);
    } catch (err) {
      console.error(err);
    }
  };

  const translate = async () => translateInstant(text);

  return (
    <div className="container">
      <h2>🌍 Universal Voice Translator</h2>

      <div className="lang-box">
        <label>From</label>
        <select value={fromLang} onChange={e => setFromLang(e.target.value)}>
          {languages.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
        </select>

        <label>To</label>
        <select value={toLang} onChange={e => setToLang(e.target.value)}>
          {languages.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
        </select>
      </div>

      <textarea
        rows="5"
        placeholder="Type or Speak..."
        value={text}
        onChange={e => setText(e.target.value)}
      />

      <div className="btn-group">
        <button onClick={voiceInput}>🎤 Speak</button>
        <button className="translate-btn" onClick={translate}>⚡ Translate</button>
      </div>

      <h3>Result</h3>
      <div className="output">{output || "..."}</div>

      <button onClick={() => speakOutput(output)} disabled={!output} className="play-btn">
        🔊 Play Result
      </button>
    </div>
  );
}

export default App;
