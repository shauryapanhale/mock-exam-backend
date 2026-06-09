const express = require("express");
const axios = require("axios");

const router = express.Router();

/**
 * POST /api/extract-format
 * Accepts { text: string }, forwards to FastAPI /extract-format/
 * Returns format rules JSON (subject, marks, sections).
 */
router.post("/", async (req, res) => {
  const { text } = req.body;

  if (!text || text.trim().length < 20) {
    return res.status(400).json({ status: "error", detail: "Field 'text' is required and must be at least 20 characters." });
  }

  const response = await axios.post(
    `${process.env.FASTAPI_TUNNEL_URL}/extract-format/`,
    { text },
    {
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      timeout: 60000,
    }
  );

  return res.status(200).json(response.data);
});

module.exports = router;