const express = require("express");
const router = express.Router();
const { sellingReport, croploanReport, analytics } = require("../controllers/reportController");
const { protect, requireRole } = require("../middleware/auth");

router.get("/selling", protect, requireRole("admin"), sellingReport);
router.get("/croploan", protect, requireRole("admin"), croploanReport);
router.get("/analytics", protect, analytics);

module.exports = router;
