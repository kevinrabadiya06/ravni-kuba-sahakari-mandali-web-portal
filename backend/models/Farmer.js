const mongoose = require("mongoose");

const farmerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  crop: { type: String, required: true },
  loanAmount: { type: Number, required: true },
  totalAmountPay: { type: Number },
  landAreaVigha: { type: Number },
  dueDate: { type: Date },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  // Interest calculation fields
  concessionalRate: { type: Number, default: 7 }, // percent per annum
  promptRepaymentIncentive: { type: Number, default: 3 }, // percent
  normalRate: { type: Number, default: 10 }, // bank normal rate; adjustable
  disbursedAt: { type: Date },
  closedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model("Farmer", farmerSchema);
