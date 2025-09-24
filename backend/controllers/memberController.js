const User = require("../models/User");
const bcrypt = require("bcryptjs");
const genPassword = require("../utils/genPassword");
const { sendSms } = require("../services/smsService");

// List all members
exports.list = async (req, res) => {
  try {
    const members = await User.find({ role: "member" }).sort({ createdAt: -1 }).select("-passwordHash");
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create new member (admin only)
exports.create = async (req, res) => {
  try {
    const { name, mobile, password } = req.body;
    if (!name || !mobile || !password) return res.status(400).json({ message: "Name, mobile and password required" });

    const existing = await User.findOne({ mobile: String(mobile).trim() });
    if (existing) return res.status(409).json({ message: "Mobile already registered" });

    const passwordHash = await bcrypt.hash(String(password), 10);

    const member = await User.create({
      name,
      mobile: String(mobile).trim(),
      role: "member",
      passwordHash,
      forcePasswordChange: true,
      mobileVerified: true
    });

    // OTP/SMS disabled by request; no SMS sent

    const memberSafe = member.toObject();
    delete memberSafe.passwordHash;
    res.status(201).json({ member: memberSafe });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Update member (admin or member themselves can update)
exports.update = async (req, res) => {
  try {
    const { id } = req.params;

    // Only admin or the member themselves can update
    if (req.user.role !== "admin" && req.user._id.toString() !== id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const updated = await User.findByIdAndUpdate(id, req.body, { new: true }).select("-passwordHash");
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete member (admin only)
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    await User.findByIdAndDelete(id);
    res.json({ message: "Member deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
