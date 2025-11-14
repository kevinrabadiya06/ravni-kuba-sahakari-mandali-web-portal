const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/farmerController");
const { protect, requireRole } = require("../middleware/auth");

router.get("/", protect, ctrl.list);
router.post("/", protect, requireRole("admin"), ctrl.create);
router.put("/:id", protect, requireRole("admin"), ctrl.update);
router.delete("/:id", protect, requireRole("admin"), ctrl.delete);
router.get("/interest/summary", protect, ctrl.interestSummary);

module.exports = router;
