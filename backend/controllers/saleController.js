const mongoose = require("mongoose");
const Sale = require("../models/Sale");
const Fertilizer = require("../models/Fertilizer");

exports.createSale = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const itemsReq = req.body.items || [];
    const customerName = String(req.body.customerName || "").trim();
    if (!customerName) throw new Error("Customer name is required");
    let total = 0;
    const items = [];

    for (const it of itemsReq) {
      const fert = await Fertilizer.findById(it.fertilizerId).session(session);
      if (!fert || fert.quantity < it.qty) throw new Error("Insufficient stock");
      fert.quantity -= it.qty;
      await fert.save({ session });
      items.push({ fertilizer: fert._id, name: fert.name, qty: it.qty, rate: fert.rate, amount: it.qty * fert.rate });
      total += it.qty * fert.rate;
    }

    const sale = await Sale.create([{ member: req.user._id, seller: req.user._id, customerName, items, totalAmount: total, status: "completed", completedAt: new Date() }], { session });
    await session.commitTransaction();
    res.json({ message: "Sale completed", sale: sale[0] });
  } catch (err) {
    await session.abortTransaction();
    res.status(400).json({ message: err.message });
  } finally {
    session.endSession();
  }
};

exports.listSales = async (req, res) => {
  try {
    const { fertilizerName, startDate, endDate } = req.query;
    const query = {};

    if (startDate || endDate) {
      query.completedAt = {};
      if (startDate) query.completedAt.$gte = new Date(startDate);
      if (endDate) query.completedAt.$lte = new Date(endDate);
    }

    let sales = await Sale.find(query)
      .populate("member", "name mobile")
      .populate("seller", "name mobile")
      .sort({ completedAt: -1 });

    if (fertilizerName) {
      const nameLower = String(fertilizerName).toLowerCase();
      sales = sales.map(s => ({
        ...s.toObject(),
        items: s.items.filter(it => String(it.name).toLowerCase().includes(nameLower))
      })).filter(s => s.items.length > 0);
    }

    res.json(sales);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
