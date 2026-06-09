const express = require('express')
const axios   = require('axios')
const router  = express.Router()

const FASTAPI = process.env.FASTAPI_TUNNEL_URL
const HEADERS = { 'ngrok-skip-browser-warning': 'true' }

router.post('/enroll', async (req, res) => {
  const { user_id, image_b64, photo_index } = req.body
  const response = await axios.post(`${FASTAPI}/face/enroll`, { user_id, image_b64, photo_index }, { headers: HEADERS, timeout: 30000 })
  res.json(response.data)
})

router.post('/verify', async (req, res) => {
  const { user_id, image_b64 } = req.body
  const response = await axios.post(`${FASTAPI}/face/verify`, { user_id, image_b64 }, { headers: HEADERS, timeout: 15000 })
  res.json(response.data)
})

router.get('/status/:userId', async (req, res) => {
  const response = await axios.get(`${FASTAPI}/face/status/${req.params.userId}`, { headers: HEADERS, timeout: 10000 })
  res.json(response.data)
})

// ── Reset for re-enrollment ────────────────────────────────────────────────
router.delete('/reset/:userId', async (req, res) => {
  const response = await axios.delete(`${FASTAPI}/face/reset/${req.params.userId}`, { headers: HEADERS, timeout: 10000 })
  res.json(response.data)
})

module.exports = router