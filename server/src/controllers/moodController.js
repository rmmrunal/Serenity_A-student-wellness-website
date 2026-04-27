const { validationResult } = require("express-validator");
const { toMidnightLocal } = require("../utils/date");
const { Mood } = require("../models/Mood");

function getUserId(req) {
  return req.user.userId;
}

async function upsertMood(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: "Invalid input", errors: errors.array() });
  }

  const userId = getUserId(req);
  const { mood, date } = req.body;

  const when = toMidnightLocal(date ? new Date(date) : new Date());

  const updated = await Mood.findOneAndUpdate(
    { userId, date: when },
    { userId, mood, date: when },
    { new: true, upsert: true }
  );

  return res.status(201).json({ mood: updated.mood, date: updated.date });
}

async function getHistory(req, res) {
  const userId = getUserId(req);

  const history = await Mood.find({ userId }).sort({ date: -1 }).limit(60);
  return res.json(
    history.map((m) => ({
      id: m._id.toString(),
      mood: m.mood,
      date: m.date,
    }))
  );
}

module.exports = { upsertMood, getHistory };

