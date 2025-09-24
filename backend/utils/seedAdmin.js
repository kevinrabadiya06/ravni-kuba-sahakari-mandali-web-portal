const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.error("❌ MongoDB Connection Failed:", err));

const seed = async () => {
  try {
    const hashedAdminPassword = await bcrypt.hash("kevin", 10);
    const hashedMemberPassword = await bcrypt.hash("keval", 10);

    // ✅ Admin (uses mobile as unique key)
    await User.updateOne(
      { mobile: 9876543210 },
      {
        $set: {
          name: "Kevin Rabadiya",
          mobile: 9876543210,
          passwordHash: hashedAdminPassword,
          role: "admin",
          mobileVerified: true,
          forcePasswordChange: true
        }
      },
      { upsert: true }
    );

    // ✅ Member (uses mobile as unique key)
    await User.updateOne(
      { mobile: 1223344556 },
      {
        $set: {
          name: "Keval Patel",
          mobile: 1223344556,
          passwordHash: hashedMemberPassword,
          role: "member",
        }
      },
      { upsert: true }
    );

    console.log("✅ Admin & Member seeded successfully!");
  } catch (error) {
    console.error("❌ Error seeding admin:", error.message);
  } finally {
    mongoose.connection.close();
  }
};

seed();
