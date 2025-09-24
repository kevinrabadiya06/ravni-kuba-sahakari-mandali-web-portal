const Fertilizer = require("../models/Fertilizer");

exports.list = async (req, res) => res.json(await Fertilizer.find());

exports.createOrReplenish = async (req, res) => {
  const { name, quantity, rate } = req.body;
  let fert = await Fertilizer.findOne({ name });
  if (fert) {
    fert.quantity += quantity;
    fert.rate = rate;
    await fert.save();
  } else fert = await Fertilizer.create({ name, quantity, rate });
  res.json(fert);
};

exports.update = async (req, res) => res.json(await Fertilizer.findByIdAndUpdate(req.params.id, req.body, { new: true }));

exports.delete = async (req, res) => {
  await Fertilizer.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
};
