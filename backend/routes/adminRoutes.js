const express = require("express");
const router = express.Router();
const { dashboard } = require("../controllers/adminController");
const { protect, requireRole } = require("../middleware/auth");

router.get("/dashboard", protect, requireRole("admin"), dashboard);

module.exports = router;
