const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const User = require("../models/User");

function signToken(user) {
  const payload = {
    userId: user._id.toString(),
    anonymous: !!user.anonymous,
  };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
}

function generateAnonymousEmail() {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `anon-${suffix}@serenity.local`;
}

async function register(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: "Invalid input", errors: errors.array() });
  }

  const { name, email, password, anonymous } = req.body;
  const isAnonymous = !!anonymous;

  const normalizedEmail = isAnonymous ? generateAnonymousEmail() : email;
  const rawPassword = isAnonymous
    ? Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)
    : password;

  if (!isAnonymous && (!normalizedEmail || !rawPassword)) {
    return res.status(400).json({ message: "Email and password are required for standard signup" });
  }

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing && !isAnonymous) {
    return res.status(409).json({ message: "Email already in use" });
  }

  const hashed = await bcrypt.hash(rawPassword, 10);
  const user = await User.create({
    name: isAnonymous ? "Anonymous" : name || "",
    email: normalizedEmail,
    password: hashed,
    anonymous: isAnonymous,
  });

  const token = signToken(user);
  return res.status(201).json({
    token,
    user: { id: user._id.toString(), name: user.name, email: user.email, anonymous: user.anonymous },
  });
}

async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: "Invalid input", errors: errors.array() });
  }

  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = signToken(user);
  return res.json({
    token,
    user: { id: user._id.toString(), name: user.name, email: user.email, anonymous: user.anonymous },
  });
}

module.exports = { register, login };

