const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const sessions = {};

// Mask PAN for storage/display
function maskPan(pan) {
  if (!pan || pan.length < 10) return pan;
  return pan.substring(0, 6) + "*".repeat(pan.length - 10) + pan.substring(pan.length - 4);
}

app.get("/", (req, res) => {
  res.send("Backend is running ✅");
});

// Create session
app.post("/nfc/session", (req, res) => {
  const sessionId = uuidv4();
  sessions[sessionId] = { status: "pending", data: null };
  res.json({ sessionId });
});

// Submit card data from native app
app.post("/nfc/submit", (req, res) => {
  const { sessionId, cardNumber, expiry } = req.body;
  if (!sessions[sessionId]) return res.status(404).json({ error: "session not found" });

  // Mask PAN before storing
  const maskedCard = maskPan(cardNumber);

  sessions[sessionId] = {
    status: "ready",
    data: {
      cardNumber: maskedCard,
      expiry
    }
  };
  return res.json({ status: "ok" });
});

// Fetch card data for frontend
app.get("/nfc/result/:sessionId", (req, res) => {
  const { sessionId } = req.params;
  if (!sessions[sessionId]) return res.status(404).json({ error: "not found" });
  res.json(sessions[sessionId]);
});

app.listen(3000, "0.0.0.0", () => {
  console.log("Server running on http://0.0.0.0:3000");
});
