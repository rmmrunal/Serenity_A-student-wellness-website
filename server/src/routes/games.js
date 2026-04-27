const express = require("express");
const { body, query } = require("express-validator");
const { requireAuth } = require("../middleware/authMiddleware");
const { asyncHandler } = require("../middleware/asyncHandler");
const gamesController = require("../controllers/gamesController");
const { GAME_TYPES } = require("../models/GameSession");
const { MOODS } = require("../models/Mood");

function gamesRoutes() {
  const router = express.Router();

  router.get(
    "/list",
    [query("mood").optional().isString().isLength({ min: 2, max: 40 })],
    asyncHandler(gamesController.listGames)
  );

  router.post(
    "/session",
    requireAuth,
    [
      body("gameType").isString().isIn(GAME_TYPES),
      body("duration").isNumeric().toFloat(),
      body("timestamp").optional().isISO8601(),
    ],
    asyncHandler(gamesController.saveSession)
  );

  router.post(
    "/feedback",
    requireAuth,
    [
      body("gameType").isString().isIn(GAME_TYPES),
      body("moodBefore").isString().isIn(MOODS),
      body("moodAfter").isString().isIn(MOODS),
    ],
    asyncHandler(gamesController.saveFeedback)
  );

  return router;
}

module.exports = { gamesRoutes };
