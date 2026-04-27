const User = require("../models/User");

async function getProfile(req, res) {
  const userId = req.user.userId;
  const user = await User.findById(userId).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });

  return res.json({
    id: user._id.toString(),
    name: user.anonymous ? "Anonymous" : user.name,
    email: user.anonymous ? null : user.email,
    anonymous: !!user.anonymous,
    createdAt: user.createdAt,
  });
}

module.exports = { getProfile };

