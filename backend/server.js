require("dotenv").config();

if (!process.env.VERCEL) {
  require("dns").setServers(["8.8.8.8", "1.1.1.1"]);
}

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const authRoute = require("./routes/authRoute");
const productRoute = require("./routes/productRoute");
const orderRoute = require("./routes/orderRoute");
const testimonialRoute = require("./routes/testimonialRoute");
const reviewRoute = require("./routes/reviewRoute");
const subscriptionRoute = require("./routes/subscriptionRoute");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Connect to MongoDB (reuses the connection on Vercel)
async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB Connected");
}

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.log("MongoDB Connection Error:", error);
    res.status(500).json({ message: "Database connection failed" });
  }
});

app.use("/api", authRoute);
app.use("/api/products", productRoute);
app.use("/api/products", reviewRoute);
app.use("/api/orders", orderRoute);
app.use("/api/testimonials", testimonialRoute);
app.use("/api/subscription", subscriptionRoute);

app.get("/", (req, res) => {
  res.json({ message: "E-Commerce Backend Running" });
});

// Local only: Vercel does not use listen
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 9000;
  connectDB()
    .then(() => {
      app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch((error) => console.log("MongoDB Connection Error:", error));
}

module.exports = app;