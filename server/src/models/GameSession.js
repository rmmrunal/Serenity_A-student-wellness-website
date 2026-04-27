const mongoose = require("mongoose");

const GAME_TYPES = ["breathing", "color", "memory", "music", "focus"];

const GameSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    gameType: { type: String, required: true, enum: GAME_TYPES, index: true },
    duration: { type: Number, required: true, min: 0 }, // seconds
    timestamp: { type: Date, required: true, default: () => new Date(), index: true },
  },
  { timestamps: false }
);

module.exports = {
  GameSession: mongoose.model("GameSession", GameSessionSchema),
  GAME_TYPES,
};
