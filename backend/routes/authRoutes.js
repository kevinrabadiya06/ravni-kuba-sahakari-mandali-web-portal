const express = require("express");
const router = express.Router();
const { login } = require("../controllers/authController");

// Login route (mobile + password)
router.post("/login", login);

module.exports = router;
