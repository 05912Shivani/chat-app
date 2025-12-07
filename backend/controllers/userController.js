// backend/controllers/userController.js
const User = require("../models/User");

exports.listUsers = async (req, res) => {
  try {
    // Get current user ID from session or query for testing
    const currentUserId = req.session?.userId || req.query.userId;

    const users = await User.find({ _id: { $ne: currentUserId } }).select("_id email");
    res.json(users);
  } catch (err) {
    console.error("listUsers error:", err);
    res.status(500).json({ message: "Failed to fetch users" });
  }
};
