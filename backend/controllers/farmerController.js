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
      // Set disbursed date if not set
      if (!current?.disbursedAt) updates.disbursedAt = new Date();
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

// Compute interest summary for each farmer per policy
exports.interestSummary = async (req, res) => {
  const farmers = await Farmer.find();
  const today = new Date();
  const msPerDay = 24 * 60 * 60 * 1000;
  const toDays = (from, to) => Math.max(0, Math.round((to - from) / msPerDay));

  const results = farmers.map(f => {
    const principal = f.loanAmount || 0;
    const concessionalRate = f.concessionalRate ?? 7; // % p.a.
    const incentive = f.promptRepaymentIncentive ?? 3; // %
    const normalRate = f.normalRate ?? 10; // % p.a.

    const disbursedAt = f.disbursedAt ? new Date(f.disbursedAt) : (f.createdAt ? new Date(f.createdAt) : today);
    const dueDate = f.dueDate ? new Date(f.dueDate) : new Date(disbursedAt.getTime());
    if (!f.dueDate) { dueDate.setFullYear(disbursedAt.getFullYear() + 1); }

    const isOverdue = today > dueDate && f.status !== "rejected";
    const effectiveConcessional = (concessionalRate - (f.status === "approved" ? incentive : 0));

    // Interest till today based on rules
    let interestRateApplied = isOverdue ? normalRate : concessionalRate;
    let interestStart = disbursedAt;
    let interestEnd = today;

    // If prompt repayment before due date and closed, apply incentive
    let effectiveRate = interestRateApplied;
    if (f.closedAt) {
      const closedDate = new Date(f.closedAt);
      if (closedDate <= dueDate) {
        effectiveRate = concessionalRate - incentive;
        interestEnd = closedDate;
      } else {
        effectiveRate = normalRate;
        interestEnd = closedDate;
      }
    } else {
      // if not closed and overdue -> normal rate from due date onward
      if (today > dueDate) {
        // compute two segments: concessional until dueDate, then normal after
        const daysConcessional = toDays(interestStart, dueDate);
        const daysNormal = toDays(dueDate, today);
        const interestConcessional = principal * (concessionalRate / 100) * (daysConcessional / 365);
        const interestNormal = principal * (normalRate / 100) * (daysNormal / 365);
        const totalInterest = interestConcessional + interestNormal;
        return {
          _id: f._id,
          name: f.name,
          crop: f.crop,
          principal,
          concessionalRate,
          incentive,
          normalRate,
          disbursedAt,
          dueDate,
          status: f.status,
          isOverdue: true,
          interestAccrued: Math.round(totalInterest),
          effectiveRate: normalRate,
          note: "Overdue: concessional lost; normal rate applies post due date"
        };
      }
      effectiveRate = concessionalRate; // not closed yet and before due date
    }

    const days = toDays(interestStart, interestEnd);
    let interestAccrued = principal * (effectiveRate / 100) * (days / 365);
    // Apply incentive only if closed before due date
    if (f.closedAt && new Date(f.closedAt) <= dueDate) {
      // already adjusted via effectiveRate calculation above
    }

    return {
      _id: f._id,
      name: f.name,
      crop: f.crop,
      principal,
      concessionalRate,
      incentive,
      normalRate,
      disbursedAt,
      dueDate,
      status: f.status,
      isOverdue,
      interestAccrued: Math.round(interestAccrued),
      effectiveRate,
      note: isOverdue ? "Overdue" : (f.closedAt ? "Closed" : "In concessional period")
    };
  });

  res.json(results);
};
