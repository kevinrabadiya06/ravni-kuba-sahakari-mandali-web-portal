const express = require("express");
const router = express.Router();
const { getProfile, updateProfile, verifyMobileOtp, changePassword } = require("../controllers/profileController");
const { protect } = require("../middleware/auth");

router.get("/", protect, getProfile);
router.put("/", protect, updateProfile);
// OTP sending disabled
router.post("/verify-mobile-otp", protect, verifyMobileOtp);
router.post("/change-password", protect, changePassword);

module.exports = router;
