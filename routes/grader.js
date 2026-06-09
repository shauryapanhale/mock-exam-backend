const express = require('express')
const axios   = require('axios')
const router  = express.Router()

const FASTAPI = process.env.FASTAPI_TUNNEL_URL || 'http://localhost:8000'
const HEADERS = { 'ngrok-skip-browser-warning': 'true', 'Content-Type': 'application/json' }

router.post('/', async (req, res) => {
  const { question, expected_answer, student_answer, max_marks } = req.body

  // ── Instant zero for blank answers — no AI call needed ──────────────────
  if (!student_answer || !student_answer.trim()) {
    return res.json({ awarded_marks: 0, feedback: 'Question Not Attempted' })
  }

  try {
    const response = await axios.post(
      `${FASTAPI}/grade/`,
      { question, expected_answer, student_answer, max_marks },
      { headers: HEADERS, timeout: 30000 }
    )
    res.json(response.data)
  } catch (err) {
    console.error('[grader] Error:', err.response?.data || err.message)
    res.status(500).json({
      detail: err.response?.data?.detail || err.message,
      awarded_marks: 0,
      feedback: 'Grading failed — server unreachable.'
    })
  }
})

module.exports = router