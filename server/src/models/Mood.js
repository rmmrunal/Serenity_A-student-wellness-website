const mongoose = require("mongoose");

const MOODS = ["happy", "sad", "neutral", "angry"];

const MoodSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    mood: { type: String, required: true, enum: MOODS },
    date: { type: Date, required: true, index: true }, // stored as midnight for the day
  },
  { timestamps: true }
);

// Ensure one mood per user per day.
MoodSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = {
  Mood: mongoose.model("Mood", MoodSchema),
  MOODS,
};

