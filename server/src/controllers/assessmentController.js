const { validationResult } = require("express-validator");
const Assessment = require("../models/Assessment");

async function submit(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: "Invalid input", errors: errors.array() });
  }

  const userId = req.user.userId;
  const { category, score } = req.body;

  const assessment = await Assessment.create({
    userId,
    category,
    score,
    date: new Date(),
  });

  return res.status(201).json({
    id: assessment._id.toString(),
    userId: assessment.userId.toString(),
    category: assessment.category,
    score: assessment.score,
    date: assessment.date,
  });
}

async function history(req, res) {
  const userId = req.user.userId;
  const list = await Assessment.find({ userId }).sort({ date: -1 }).limit(20);
  return res.json(
    list.map((a) => ({
      id: a._id.toString(),
      category: a.category,
      score: a.score,
      date: a.date,
    }))
  );
}

module.exports = { submit, history };

