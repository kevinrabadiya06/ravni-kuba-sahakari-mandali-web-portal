const Farmer = require("../models/Farmer");

exports.list = async (req, res) => {
  const { status } = req.query;
  const query = {};
  if (status) query.status = status;
  const items = await Farmer.find(query).sort({ dueDate: 1, createdAt: -1 });
  res.json(items);
};

exports.create = async (req, res) => {
  const body = { ...req.body };
  if (!body.dueDate) {
    body.dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // default due in 30 days
  }
  if (body.totalAmountPay == null) {
    body.totalAmountPay = body.loanAmount;
  }
  const created = await Farmer.create(body);
  res.status(201).json(created);
};

exports.update = async (req, res) => {
  const isAdmin = req.user?.role === "admin";
  if (isAdmin) {
    const updates = { ...req.body };
    // When loan approved, extend due date by 1 year
    if (updates.status === "approved") {
      const current = await Farmer.findById(req.params.id);
      const baseDate = current?.dueDate ? new Date(current.dueDate) : new Date();
      const extended = new Date(baseDate);
      extended.setFullYear(extended.getFullYear() + 1);
      updates.dueDate = extended;
    }
    const updated = await Farmer.findByIdAndUpdate(req.params.id, updates, { new: true });
    return res.json(updated);
  }
  // Members can only update loan status
  const allowedStatuses = ["pending", "approved", "rejected"];
  const { status } = req.body || {};
  if (!allowedStatuses.includes(status)) {
    return res.status(403).json({ message: "Forbidden: Only status can be updated" });
  }
  const updated = await Farmer.findByIdAndUpdate(req.params.id, { status }, { new: true });
  return res.json(updated);
};

exports.delete = async (req, res) => {
  await Farmer.findByIdAndDelete(req.params.id);
  res.json({ message: "Farmer deleted" });
};
