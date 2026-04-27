const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const { loadEnv } = require("./config/env");
const { authRoutes } = require("./routes/auth");
const { userRoutes } = require("./routes/user");
const { moodRoutes } = require("./routes/mood");
const { chatRoutes } = require("./routes/chat");
const { supportRoutes } = require("./routes/support");
const { assessmentRoutes } = require("./routes/assessment");
const { gamesRoutes } = require("./routes/games");
const { errorHandler } = require("./middleware/errorHandler");

function createApp() {
  loadEnv();

  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || "*",
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan("dev"));

  app.get("/health", (req, res) => {
    res.json({ ok: true, service: "serenity-server" });
  });

  // Basic global throttling to protect the API.
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 300,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.use("/api/auth", authRoutes());
  app.use("/api/user", userRoutes());
  app.use("/api/mood", moodRoutes());
  app.use("/api/chat", chatRoutes());
  app.use("/api", supportRoutes()); // /api/counselors, /api/book-session
  app.use("/api/assessment", assessmentRoutes());
  app.use("/api/games", gamesRoutes());

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };

