const mongoose = require("mongoose");

const fertilizerSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  quantity: { type: Number, default: 0 },
  rate: { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model("Fertilizer", fertilizerSchema);
