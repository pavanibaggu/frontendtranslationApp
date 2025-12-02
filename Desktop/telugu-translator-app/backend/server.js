const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const translate = require("google-translate-api-x");

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Connections
mongoose
  .connect("mongodb://127.0.0.1:27017/translator")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ MongoDB Error:", err));

// History Schemas
const History = mongoose.model("History", {
  inputText: String,
  translatedText: String,
  fromLang: String,
  toLang: String,
  detectedLanguage: String,
  createdAt: { type: Date, default: Date.now },
});

// Translate Endpoint
app.post("/translate", async (req, res) => {
  try {
    let { text, from, to } = req.body;
    if (!text) return res.status(400).json({ error: "Text required!" });

    // Auto detect source
    let detectedFrom = from;
    if (from === "auto") {
      const detect = await translate(text, { to: "en" });
      detectedFrom = detect.from.language.iso;
    }

    // Translate text
    const result = await translate(text, { from: detectedFrom, to });

    // Save to DB
    await History.create({
      inputText: text,
      translatedText: result.text,
      fromLang: detectedFrom,
      toLang: to,
      detectedLanguage: result.from.language.iso,
    });

    res.json({ translated: result.text, detectedLanguage: result.from.language.iso });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Translation failed" });
  }
});

// Get Translation History
app.get("/history", async (req, res) => {
  const data = await History.find().sort({ createdAt: -1 });
  res.json(data);
});

// Delete History
app.delete("/history", async (req, res) => {
  await History.deleteMany();
  res.json({ message: "History Deleted" });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Backend running on PORT ${PORT}`));
