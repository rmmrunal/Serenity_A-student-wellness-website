const dotenv = require("dotenv");

function loadEnv() {
  if (process.env.NODE_ENV === "test") return;
  // Load .env if present; safe in production where env vars are injected.
  dotenv.config();
}

module.exports = { loadEnv };

