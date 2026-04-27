const mongoose = require("mongoose");

const ChatSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false, index: true },
    message: { type: String, required: true, trim: true },
    response: { type: String, required: true },
    timestamp: { type: Date, required: true, default: () => new Date() },
  },
  { timestamps: false }
);

module.exports = mongoose.model("Chat", ChatSchema);

