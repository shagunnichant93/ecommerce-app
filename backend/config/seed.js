const Product = require("../models/Product");

const seedProducts = async () => {
  try {
    const count = await Product.countDocuments();

    if (count === 0) {
      await Product.insertMany([
        {
          name: "Wireless Headphones",
          price: 1999,
          image: "https://placehold.co/300x300?text=Headphones",
          category: "Electronics",
          description: "Wireless Bluetooth headphones",
          stock: 10,
        },
        {
          name: "Smart Watch",
          price: 2499,
          image: "https://placehold.co/300x300?text=Smart+Watch",
          category: "Electronics",
          description: "Smart watch with fitness tracking",
          stock: 10,
        },
        {
          name: "Running Shoes",
          price: 1799,
          image: "https://placehold.co/300x300?text=Shoes",
          category: "Fashion",
          description: "Comfortable running shoes",
          stock: 10,
        },
        {
          name: "Backpack",
          price: 1299,
          image: "https://placehold.co/300x300?text=Backpack",
          category: "Accessories",
          description: "Everyday travel backpack",
          stock: 10,
        },
      ]);

      console.log("Sample products inserted successfully!");
    }
  } catch (error) {
    console.error("Product seeding failed:", error.message);
  }
};

module.exports = seedProducts;