const express = require("express");
const cors = require("cors");
const dbConnect = require("./config/db");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

dbConnect();

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/profile", require("./routes/profileRoutes"));
app.use("/api/farmers", require("./routes/farmerRoutes"));
app.use("/api/members", require("./routes/memberRoutes"));
app.use("/api/fertilizers", require("./routes/fertilizerRoutes"));
app.use("/api/sales", require("./routes/saleRoutes"));
app.use("/api/reports", require("./routes/reportRoutes"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
