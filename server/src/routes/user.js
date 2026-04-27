const express = require("express");
const { requireAuth } = require("../middleware/authMiddleware");
const { asyncHandler } = require("../middleware/asyncHandler");
const userController = require("../controllers/userController");

function userRoutes() {
  const router = express.Router();
  router.get("/profile", requireAuth, asyncHandler(userController.getProfile));
  return router;
}

module.exports = { userRoutes };

