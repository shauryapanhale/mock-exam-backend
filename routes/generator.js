const express = require("express");
const axios = require("axios");
const router = express.Router();

// In-memory job store { jobId: { status, result, error } }
const jobs = {};

router.post("/", async (req, res) => {
  const { format_rules, notes_path } = req.body;
  if (!format_rules) return res.status(400).json({ error: "format_rules is required." });
  if (!notes_path)   return res.status(400).json({ error: "notes_path is required." });

  const jobId = `job_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  jobs[jobId] = { status: "running" };

  // Respond immediately — don't await
  res.json({ jobId, status: "running" });

  // Fire the actual generation in background
  const fastApiUrl = process.env.FASTAPI_TUNNEL_URL || "http://localhost:8000";
  axios.post(
    `${fastApiUrl}/generate-exam/`,
    { format_rules, notes_path },
    {
      headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
      timeout: 900000, // 15 min — only limited by Axios/Node, not Ngrok
    }
  )
  .then(response => {
    jobs[jobId] = { status: "done", result: response.data };
    console.log(`[Generator] Job ${jobId} complete`);
  })
  .catch(err => {
    jobs[jobId] = { status: "error", error: err.response?.data?.detail || err.message };
    console.error(`[Generator] Job ${jobId} failed:`, err.message);
  });
});

// Poll endpoint — frontend calls this every 5s
router.get("/status/:jobId", (req, res) => {
  const job = jobs[req.params.jobId];
  if (!job) return res.status(404).json({ error: "Job not found." });
  res.json(job);
});

module.exports = router;