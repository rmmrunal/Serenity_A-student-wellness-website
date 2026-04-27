const { validationResult } = require("express-validator");
const { GameSession } = require("../models/GameSession");
const GameFeedback = require("../models/GameFeedback");

const GAME_LIBRARY = [
  {
    type: "breathing",
    title: "Breathing Exercise",
    description: "Gentle inhale-hold-exhale guidance to calm your body and mind.",
  },
  {
    type: "color",
    title: "Color Therapy",
    description: "Tap soothing colors and let the background transition softly.",
  },
  {
    type: "memory",
    title: "Memory Match",
    description: "Low-pressure matching game designed for light focus.",
  },
  {
    type: "music",
    title: "Relaxation Mode",
    description: "Play calming ambient sounds like rain, ocean, and piano.",
  },
  {
    type: "focus",
    title: "Focus Timer",
    description: "Soft Pomodoro flow: 25-minute focus and 5-minute recovery break.",
  },
];

const RECOMMENDATION_MAP = {
  sad: ["breathing", "music"],
  stressed: ["focus", "breathing"],
  angry: ["breathing", "color"],
  neutral: ["focus", "memory"],
  happy: ["memory", "color"],
  low_energy: ["color", "memory"],
};

function recommendByMood(mood) {
  const key = String(mood || "").trim().toLowerCase();
  return RECOMMENDATION_MAP[key] || RECOMMENDATION_MAP.neutral;
}

function getUserId(req) {
  return req.user.userId;
}

async function listGames(req, res) {
  const mood = req.query.mood;
  const recommendedTypes = recommendByMood(mood);
  const games = GAME_LIBRARY.map((g) => ({
    ...g,
    recommended: recommendedTypes.includes(g.type),
  }));
  return res.json({ mood: mood || null, recommendedTypes, games });
}

async function saveSession(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: "Invalid input", errors: errors.array() });
  }

  const session = await GameSession.create({
    userId: getUserId(req),
    gameType: req.body.gameType,
    duration: req.body.duration,
    timestamp: req.body.timestamp ? new Date(req.body.timestamp) : new Date(),
  });

  return res.status(201).json({
    id: session._id.toString(),
    gameType: session.gameType,
    duration: session.duration,
    timestamp: session.timestamp,
  });
}

async function saveFeedback(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: "Invalid input", errors: errors.array() });
  }

  const { gameType, moodBefore, moodAfter } = req.body;

  const moodScore = { angry: 0, sad: 1, neutral: 2, happy: 3 };
  const improvementScore = moodScore[moodAfter] - moodScore[moodBefore];

  const feedback = await GameFeedback.create({
    userId: getUserId(req),
    gameType,
    moodBefore,
    moodAfter,
    improvementScore,
  });

  return res.status(201).json({
    id: feedback._id.toString(),
    gameType: feedback.gameType,
    moodBefore: feedback.moodBefore,
    moodAfter: feedback.moodAfter,
    improvementScore: feedback.improvementScore,
  });
}

module.exports = { listGames, saveSession, saveFeedback };
