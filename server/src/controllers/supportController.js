const { validationResult } = require("express-validator");
const Session = require("../models/Session");

const COUNSELORS = [
  { name: "Dr. Aanya Kapoor", specialization: "Anxiety & Stress", available: true },
  { name: "Prof. Arjun Mehta", specialization: "Exam Stress & Coping", available: true },
  { name: "Counselor Nisha Verma", specialization: "Mindfulness & Wellbeing", available: true },
  { name: "Therapist Rahul Iyer", specialization: "Emotional Regulation", available: true },
];

function getCounselors(req, res) {
  return res.json(COUNSELORS);
}

async function bookSession(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: "Invalid input", errors: errors.array() });
  }

  const userId = req.user.userId;
  const { counselorName, date } = req.body;
  const when = new Date(date);
  if (Number.isNaN(when.getTime())) {
    return res.status(400).json({ message: "Invalid date" });
  }

  const session = await Session.create({
    userId,
    counselorName,
    date: when,
    status: "scheduled",
  });

  return res.status(201).json({
    id: session._id.toString(),
    userId: session.userId.toString(),
    counselorName: session.counselorName,
    date: session.date,
    status: session.status,
  });
}

module.exports = { getCounselors, bookSession };

