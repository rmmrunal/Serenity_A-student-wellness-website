const express = require("express");
const { body } = require("express-validator");
const { requireAuth } = require("../middleware/authMiddleware");
const { asyncHandler } = require("../middleware/asyncHandler");
const moodController = require("../controllers/moodController");
const { MOODS } = require("../models/Mood");

function moodRoutes() {
  const router = express.Router();

  router.post(
    "/",
    requireAuth,
    [
      body("mood").isString().isIn(MOODS),
      body("date").optional().isISO8601(),
    ],
    asyncHandler(moodController.upsertMood)
  );

  router.get("/history", requireAuth, asyncHandler(moodController.getHistory));

  return router;
}

module.exports = { moodRoutes };

