const express = require("express");
const { body } = require("express-validator");
const { asyncHandler } = require("../middleware/asyncHandler");
const { optionalAuth } = require("../middleware/optionalAuth");
const chatController = require("../controllers/chatController");

function chatRoutes() {
  const router = express.Router();

  router.post(
    "/",
    optionalAuth,
    [
      body("message").isString().isLength({ min: 1, max: 2000 }),
      body("history").optional().isArray(),
    ],
    asyncHandler(chatController.chat)
  );

  return router;
}

module.exports = { chatRoutes };

