// Run ONCE to point your existing products to the new local images.
// Usage (from the backend folder):  node config/updateImages.js
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const Product = require("../models/Product");

// product name (exactly as in your database)  ->  image path inside frontend/public
const images = {
  "Wireless Headphones": "/images/headphones.svg",
  "Smart Watch": "/images/smartwatch.svg",
  "Running Shoes": "/images/shoes.svg",
  "Backpack": "/images/backpack.svg",
};

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    for (const [name, image] of Object.entries(images)) {
      const result = await Product.updateMany({ name }, { $set: { image } });
      console.log(`${name}: ${result.matchedCount} found, ${result.modifiedCount} updated`);
    }
  } catch (error) {
    console.error("Failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
})();
