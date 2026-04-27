const mongoose = require("mongoose");
const { GAME_TYPES } = require("./GameSession");
const { MOODS } = require("./Mood");

const GameFeedbackSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    gameType: { type: String, required: true, enum: GAME_TYPES, index: true },
    moodBefore: { type: String, required: true, enum: MOODS },
    moodAfter: { type: String, required: true, enum: MOODS },
    improvementScore: { type: Number, required: true, min: -3, max: 3 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("GameFeedback", GameFeedbackSchema);
