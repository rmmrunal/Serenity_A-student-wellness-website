const mongoose = require("mongoose");

const SessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    counselorName: { type: String, required: true, trim: true },
    date: { type: Date, required: true, index: true },
    status: { type: String, enum: ["scheduled", "completed", "cancelled"], default: "scheduled", index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Session", SessionSchema);

