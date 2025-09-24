const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { sendSms } = require("../services/smsService");

exports.getProfile = (req, res) => res.json(req.user);

exports.updateProfile = async (req, res) => {
  const allowed = ["name", "email"]; // mobile change handled via OTP endpoints
  for (const k of allowed) if (k in req.body) req.user[k] = req.body[k];
  await req.user.save();
  res.json(req.user);
};

// OTP disabled: directly update mobile on verify endpoint

exports.verifyMobileOtp = async (req, res) => {
  const { newMobile } = req.body;
  if (!newMobile) return res.status(400).json({ message: "New mobile required" });
  const exists = await User.findOne({ mobile: String(newMobile).trim(), _id: { $ne: req.user._id } });
  if (exists) return res.status(409).json({ message: "Mobile already in use" });
  req.user.mobile = String(newMobile).trim();
  req.user.mobileVerified = true;
  req.user.otpCode = undefined;
  req.user.otpExpiresAt = undefined;
  await req.user.save();
  res.json({ message: "Mobile updated" });
};

exports.changePassword = async (req, res) => {
  const { oldPassword, newPassword, confirmPassword } = req.body;
  if (!oldPassword || !newPassword || !confirmPassword) return res.status(400).json({ message: "All fields required" });
  if (newPassword !== confirmPassword) return res.status(400).json({ message: "Passwords do not match" });

  const ok = await bcrypt.compare(oldPassword, req.user.passwordHash || "");
  if (!ok) return res.status(400).json({ message: "Old password incorrect" });

  req.user.passwordHash = await bcrypt.hash(newPassword, 10);
  req.user.forcePasswordChange = false;
  await req.user.save();
  res.json({ message: "Password changed" });
};
