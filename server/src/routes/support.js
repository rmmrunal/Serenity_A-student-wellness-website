const express = require("express");
const { body } = require("express-validator");
const { requireAuth } = require("../middleware/authMiddleware");
const { asyncHandler } = require("../middleware/asyncHandler");
const supportController = require("../controllers/supportController");

function supportRoutes() {
  const router = express.Router();

  router.get("/counselors", asyncHandler(supportController.getCounselors));

  router.post(
    "/book-session",
    requireAuth,
    [
      body("counselorName").isString().trim().isLength({ min: 2, max: 120 }),
      body("date").isISO8601(),
    ],
    asyncHandler(supportController.bookSession)
  );

  return router;
}

module.exports = { supportRoutes };

