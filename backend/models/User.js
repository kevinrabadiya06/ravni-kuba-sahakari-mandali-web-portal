const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String },
  mobile: { type: String, required: true, unique: true },
  mobileVerified: { type: Boolean, default: false },
  role: { type: String, enum: ["admin", "member"], default: "member" },
  passwordHash: { type: String, required: true },
  forcePasswordChange: { type: Boolean, default: false },
  // OTP fields
  otpCode: { type: String },
  otpExpiresAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
