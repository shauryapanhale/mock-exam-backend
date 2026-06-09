/**
 * Global error handler middleware.
 * Catches any error thrown in route handlers and returns a clean JSON response.
 */
const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${req.method} ${req.path} →`, err.message);

  // If the error came from Axios (i.e. FastAPI returned an error)
  if (err.response) {
    return res.status(err.response.status).json({
      status: "error",
      source: "fastapi",
      detail: err.response.data?.detail || err.response.data || "FastAPI returned an error.",
    });
  }

  // If Ngrok tunnel is unreachable (FastAPI is offline)
  if (err.code === "ECONNREFUSED" || err.code === "ENOTFOUND" || err.code === "ERR_NETWORK") {
    return res.status(503).json({
      status: "error",
      source: "tunnel",
      detail: "Cannot reach the AI server. Make sure FastAPI and Ngrok are both running on your laptop.",
    });
  }

  // Generic fallback
  return res.status(500).json({
    status: "error",
    source: "server",
    detail: err.message || "An unexpected error occurred.",
  });
};

module.exports = errorHandler;