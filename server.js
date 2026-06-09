require("dotenv").config();
require("express-async-errors");

const express = require("express");
const cors = require("cors");
const errorHandler = require("./middleware/errorHandler");

// Route imports
const ocrRoutes       = require("./routes/ocr");
const formatRoutes    = require("./routes/format");
const generatorRoutes = require("./routes/generator");
const graderRoutes    = require("./routes/grader");
const faceRouter = require('./routes/face')

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────
app.use(cors());           // Allow requests from Next.js frontend
app.use(express.json({ limit: '5mb' }))
app.use(express.urlencoded({ extended: true, limit: '5mb' }))   // Parse JSON request bodies
app.use('/api/face', faceRouter)

// ── Health Check ──────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "Mock Exam Node.js Backend is running 🚀",
    tunnel: process.env.FASTAPI_TUNNEL_URL,
  });
});

// ── API Routes ────────────────────────────────────────────────
app.use("/api/ocr",            ocrRoutes);
app.use("/api/extract-format", formatRoutes);
app.use("/api/generate-exam",  generatorRoutes);
app.use("/api/grade",          graderRoutes);

// ── 404 Handler ───────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ status: "error", detail: `Route ${req.method} ${req.path} not found.` });
});

// ── Global Error Handler (must be last) ───────────────────────
app.use(errorHandler);

// ── Start Server ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Node.js backend running on http://localhost:${PORT}`);
  console.log(`🔗 Forwarding AI requests to: ${process.env.FASTAPI_TUNNEL_URL}`);
});