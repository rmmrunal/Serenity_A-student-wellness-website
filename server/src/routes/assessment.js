const express = require("express");
const { body } = require("express-validator");
const { requireAuth } = require("../middleware/authMiddleware");
const { asyncHandler } = require("../middleware/asyncHandler");
const assessmentController = require("../controllers/assessmentController");

function assessmentRoutes() {
  const router = express.Router();

  router.post(
    "/submit",
    requireAuth,
    [
      body("category").isString().isIn(["stress", "anxiety", "wellbeing"]),
      body("score").isInt({ min: 0, max: 30 }),
    ],
    asyncHandler(assessmentController.submit)
  );

  router.get("/history", requireAuth, asyncHandler(assessmentController.history));

  return router;
}

module.exports = { assessmentRoutes };

