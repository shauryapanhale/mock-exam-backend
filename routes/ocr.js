const express = require("express");
const axios = require("axios");
const FormData = require("form-data");
const multer = require("multer");

const router = express.Router();

// Store uploaded file in memory (no disk writes needed — we forward it straight to FastAPI)
const upload = multer({ storage: multer.memoryStorage() });

/**
 * POST /api/ocr
 * Accepts a file upload, forwards it to FastAPI /ocr/, returns extracted text.
 */
router.post("/", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ status: "error", detail: "No file uploaded. Send a file with field name 'file'." });
  }

  // Rebuild the multipart form to forward to FastAPI
  const form = new FormData();
  form.append("file", req.file.buffer, {
    filename: req.file.originalname,
    contentType: req.file.mimetype,
  });

  const response = await axios.post(
    `${process.env.FASTAPI_TUNNEL_URL}/ocr/`,
    form,
    {
      headers: {
        ...form.getHeaders(),
        "ngrok-skip-browser-warning": "true",
      },
      timeout: 90000, // 90s — OCR.space can be slow on large PDFs
    }
  );

  return res.status(200).json(response.data);
});

module.exports = router;