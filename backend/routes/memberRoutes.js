const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/memberController");
const { protect, requireRole } = require("../middleware/auth");

router.get("/", protect, ctrl.list);
router.post("/", protect, requireRole("admin"), ctrl.create);
router.put("/:id", protect, ctrl.update); // member can update own loan status
router.delete("/:id", protect, requireRole("admin"), ctrl.delete);

module.exports = router;
