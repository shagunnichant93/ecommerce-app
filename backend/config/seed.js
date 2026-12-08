
const Product = require("../models/Product");
const User = require("../models/User");

const seedProducts = async () => {
  try {
    const count = await Product.countDocuments();

    if (count === 0) {
      // Find an existing admin user
      const admin = await User.findOne({ role: "admin" });

      if (!admin) {
        throw new Error(
          "No admin user found. Create an admin account before seeding products."
        );
      }

      await Product.insertMany([
        {
          name: "Wireless Headphones",
          price: 1999,
          image: "/images/headphones.svg",
          category: "Electronics",
          description: "Wireless Bluetooth headphones",
          stock: 10,
          user: admin._id,
        },
        {
          name: "Smart Watch",
          price: 2499,
          image: "/images/smartwatch.svg",
          category: "Electronics",
          description: "Smart watch with fitness tracking",
          stock: 10,
          user: admin._id,
        },
        {
          name: "Running Shoes",
          price: 1799,
          image: "/images/shoes.svg",
          category: "Fashion",
          description: "Comfortable running shoes",
          stock: 10,
          user: admin._id,
        },
        {
          name: "Backpack",
          price: 1299,
          image: "/images/backpack.svg",
          category: "Accessories",
          description: "Everyday travel backpack",
          stock: 10,
          user: admin._id,
        },
      ]);

      console.log("Sample products inserted successfully!");
    } else {
      console.log("Products already exist. Skipping seeding.");
    }
  } catch (error) {
    console.error("Product seeding failed:", error.message);
    throw error;
  }
};

module.exports = seedProducts;
