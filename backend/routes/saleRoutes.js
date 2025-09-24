const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/saleController");
const { protect, requireRole } = require("../middleware/auth");

router.get("/", protect, ctrl.listSales);
router.post("/", protect, requireRole("admin"), ctrl.createSale);

module.exports = router;
