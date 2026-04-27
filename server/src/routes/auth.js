const express = require("express");
const { body } = require("express-validator");
const { asyncHandler } = require("../middleware/asyncHandler");
const authController = require("../controllers/authController");

function authRoutes() {
  const router = express.Router();

  router.post(
    "/register",
    [
      body("name").optional().isString().trim().isLength({ max: 80 }),
      body("anonymous").optional().isBoolean().toBoolean(),
      body("email")
        .optional({ values: "falsy" })
        .isEmail()
        .withMessage("Please provide a valid email")
        .normalizeEmail(),
      body("password")
        .optional({ values: "falsy" })
        .isString()
        .isLength({ min: 8, max: 200 })
        .withMessage("Password must be at least 8 characters"),
    ],
    asyncHandler(authController.register)
  );

  router.post(
    "/login",
    [body("email").isEmail().normalizeEmail(), body("password").isString().isLength({ min: 1, max: 200 })],
    asyncHandler(authController.login)
  );

  return router;
}

module.exports = { authRoutes };

