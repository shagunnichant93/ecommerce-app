const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const seedProducts = require("./config/seed");

const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.get("/", (req, res) => {
  res.send("ShopEasy Backend is running!");
});

app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/auth", authRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: "API route not found",
  });
});

// Start application
const startServer = async () => {
  try {
    await connectDB();

    try { await seedProducts(); } catch (e) { console.log("Seeding skipped:", e.message); }

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();