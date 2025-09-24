const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/fertilizerController");
const { protect, requireRole } = require("../middleware/auth");

router.get("/", protect, ctrl.list);
router.post("/", protect, requireRole("admin"), ctrl.createOrReplenish);
router.put("/:id", protect, requireRole("admin"), ctrl.update);
router.delete("/:id", protect, requireRole("admin"), ctrl.delete);

module.exports = router;
