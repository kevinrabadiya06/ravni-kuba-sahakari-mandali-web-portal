const mongoose = require("mongoose");

const saleSchema = new mongoose.Schema({
  member: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  customerName: { type: String },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  items: [
    {
      fertilizer: { type: mongoose.Schema.Types.ObjectId, ref: "Fertilizer" },
      name: String,
      qty: Number,
      rate: Number,
      amount: Number
    }
  ],
  totalAmount: Number,
  status: { type: String, default: "completed" },
  completedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model("Sale", saleSchema);
