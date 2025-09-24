const mongoose = require("mongoose");
require("dotenv").config();

const Fertilizer = require("../models/Fertilizer");
const Farmer = require("../models/Farmer");
const Sale = require("../models/Sale");
const User = require("../models/User");

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected for Seeding Real Records"))
  .catch(err => console.error("❌ MongoDB Connection Failed:", err));

const seedRealRecords = async () => {
  try {
    // Upsert core users (do NOT wipe users; keep existing)
    const [adminUser] = await Promise.all([
      User.findOneAndUpdate(
        { mobile: "9876543210" },
        { $set: { name: "Kevin Rabadiya", mobile: "9876543210", role: "admin", mobileVerified: true } },
        { upsert: true, new: true }
      )
    ]);

    // Fertilizer stock
    const fertilizers = [
      { name: "Urea", quantity: 120, rate: 320 },
      { name: "DAP", quantity: 80, rate: 1150 },
      { name: "MOP", quantity: 60, rate: 950 },
      { name: "NPK 20-20-0", quantity: 100, rate: 1000 }, // ✅ FIXED
      { name: "Ammonium Sulphate", quantity: 75, rate: 850 }
    ];

    // Farmer crop loan
    const now = new Date();
    const plusDays = (d) => new Date(now.getTime() + d*24*60*60*1000);
    const loans = [
      { name: "Ramesh Patel", mobile: "9876543210", crop: "Cotton", loanAmount: 50000, totalAmountPay: 52000, landAreaVigha: 3.5, status: "approved", dueDate: plusDays(365) },
      { name: "Suresh Bhai", mobile: "9123456780", crop: "Wheat", loanAmount: 40000, totalAmountPay: 41000, landAreaVigha: 2, status: "pending", dueDate: plusDays(14) },
      { name: "Meena Ben", mobile: "9988776655", crop: "Groundnut", loanAmount: 30000, totalAmountPay: 30000, landAreaVigha: 1.25, status: "rejected", dueDate: plusDays(30) },
      { name: "Kiran Singh", mobile: "9012345678", crop: "Maize", loanAmount: 35000, totalAmountPay: 36000, landAreaVigha: 4, status: "approved", dueDate: plusDays(400) },
      { name: "Rajesh Kumar", mobile: "9900112233", crop: "Sugarcane", loanAmount: 45000, totalAmountPay: 47000, landAreaVigha: 5.75, status: "pending", dueDate: plusDays(21) }
    ];

    // Clear existing data (remove unnecessary old records)
    await Fertilizer.deleteMany({});
    await Farmer.deleteMany({});
    await Sale.deleteMany({});

    // Insert fresh data
    await Fertilizer.insertMany(fertilizers);
    const fertDocs = await Fertilizer.find().lean();
    await Farmer.insertMany(loans);

    // Seed sales according to new schema (seller=admin, customerName text)
    if (fertDocs.length >= 2 && adminUser) {
      const itemA = { fertilizer: fertDocs[0]._id, name: fertDocs[0].name, qty: 5, rate: fertDocs[0].rate, amount: 5 * fertDocs[0].rate };
      const itemB = { fertilizer: fertDocs[1]._id, name: fertDocs[1].name, qty: 2, rate: fertDocs[1].rate, amount: 2 * fertDocs[1].rate };
      const total1 = itemA.amount + itemB.amount;
      await Sale.insertMany([
        { customerName: "Raju Bhai", seller: adminUser._id, items: [itemA, itemB], totalAmount: total1, status: "completed", completedAt: new Date() },
        { customerName: "Mehul Patel", seller: adminUser._id, items: [itemA], totalAmount: itemA.amount, status: "completed", completedAt: new Date(Date.now()-86400000) }
      ]);
    }

    console.log("✅ Seeded fertilizers, farmers, and sales (cleaned old records)!");
  } catch (err) {
    console.error("❌ Error seeding real records:", err.message);
  } finally {
    mongoose.connection.close();
  }
};

seedRealRecords();
