const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { sendSms } = require("../services/smsService");

exports.login = async (req, res) => {
  try {
    const { mobile, password } = req.body;

    if (!mobile || !password) {
      return res.status(400).json({ message: "Mobile and password are required" });
    }

    // Normalize mobile to trimmed string for consistent lookup
    const normalizedMobile = String(mobile).trim();

    // Find user by normalized mobile
    const user = await User.findOne({ mobile: normalizedMobile });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Compare password with stored passwordHash
    if (!user.passwordHash) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const isMatch = await bcrypt.compare(String(password), user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Mobile verification not required

    // Generate JWT
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        mobile: user.mobile,
        role: user.role,
        forcePasswordChange: !!user.forcePasswordChange
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// OTP endpoints removed per request
