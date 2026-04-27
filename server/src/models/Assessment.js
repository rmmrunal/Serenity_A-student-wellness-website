const mongoose = require("mongoose");

const AssessmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    category: { type: String, required: true, enum: ["stress", "anxiety", "wellbeing"], index: true },
    score: { type: Number, required: true, min: 0, max: 30 },
    date: { type: Date, required: true, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assessment", AssessmentSchema);

