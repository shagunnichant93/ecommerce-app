
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Order = require("../models/Order");
const Product = require("../models/Product");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

router.use(protect);

// Allowed order status transitions
const allowedTransitions = {
  Pending: ["Processing", "Cancelled"],
  Processing: ["Shipped", "Cancelled"],
  Shipped: ["Delivered"],
  Delivered: [],
  Cancelled: [],
};

// CREATE ORDER — Logged-in users
router.post("/", async (req, res) => {
  const reservedProducts = [];

  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Order must contain at least one product",
      });
    }

    // Validate and combine duplicate products
    const quantities = new Map();

    for (const item of items) {
      const quantity = Number(item.quantity);

      if (
        !item.productId ||
        !mongoose.isValidObjectId(item.productId) ||
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        return res.status(400).json({
          message: "Invalid order item",
        });
      }

      const id = item.productId.toString();

      quantities.set(
        id,
        (quantities.get(id) || 0) + quantity
      );
    }

    const orderItems = [];
    let totalAmount = 0;

    // Reserve stock
    for (const [productId, quantity] of quantities) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: productId,
          stock: { $gte: quantity },
        },
        {
          $inc: { stock: -quantity },
        },
        { new: true }
      );

      if (!updatedProduct) {
        const existingProduct = await Product.findById(productId);

        if (!existingProduct) {
          throw new Error(`Product not found: ${productId}`);
        }

        throw new Error(
          `Insufficient stock for ${existingProduct.name}. Available: ${existingProduct.stock}, Requested: ${quantity}`
        );
      }

      reservedProducts.push({
        productId,
        quantity,
      });

      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        price: updatedProduct.price,
        quantity,
      });

      totalAmount += updatedProduct.price * quantity;
    }

    // Save order
    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount,
    });

    reservedProducts.length = 0;

    return res.status(201).json({
      message: "Order placed successfully",
      order,
    });

  } catch (error) {
    // Restore reserved stock if checkout fails
    for (const item of reservedProducts) {
      try {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity },
        });
      } catch (rollbackError) {
        console.error("Stock restoration failed:", rollbackError);
      }
    }

    return res.status(400).json({
      message: error.message || "Failed to place order",
    });
  }
});

// GET LOGGED-IN USER'S ORDERS
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    })
      .populate("items.product")
      .sort({ createdAt: -1 });

    return res.status(200).json(orders);

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
});

// GET ALL ORDERS — ADMIN ONLY
router.get("/admin/all", admin, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("items.product")
      .sort({ createdAt: -1 });

    return res.status(200).json(orders);

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
});

// UPDATE ORDER STATUS — ADMIN ONLY
router.patch("/:id/status", admin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    // Find current order
    const currentOrder = await Order.findById(req.params.id);

    if (!currentOrder) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    // Repeated cancellation must never restore stock again
    if (
      status === "Cancelled" &&
      currentOrder.status === "Cancelled"
    ) {
      await currentOrder.populate("user", "name email");
      await currentOrder.populate("items.product");

      return res.status(200).json({
        message: "Order was already cancelled. Stock was not restored again.",
        order: currentOrder,
      });
    }

    // Validate status transition
    if (!allowedTransitions[currentOrder.status].includes(status)) {
      return res.status(400).json({
        message: `Cannot change order status from ${currentOrder.status} to ${status}`,
      });
    }

    let order;

    // CANCEL ORDER USING A MONGODB TRANSACTION
    if (status === "Cancelled") {
      const session = await mongoose.startSession();

      let outcome = "updated";

      try {
        await session.withTransaction(async () => {
          // Reset values if transaction is retried
          order = null;
          outcome = "updated";

          // Change status only if it has not changed meanwhile
          const cancelledOrder = await Order.findOneAndUpdate(
            {
              _id: req.params.id,
              status: currentOrder.status,
            },
            {
              $set: { status: "Cancelled" },
            },
            {
              new: true,
              runValidators: true,
              session,
            }
          );

          // Handle concurrent order updates
          if (!cancelledOrder) {
            const existingOrder = await Order.findById(
              req.params.id
            ).session(session);

            if (!existingOrder) {
              outcome = "notFound";
              return;
            }

            order = existingOrder;

            if (existingOrder.status === "Cancelled") {
              outcome = "alreadyCancelled";
            } else {
              outcome = "conflict";
            }

            return;
          }

          order = cancelledOrder;

          // Restore product stock inside the transaction
          for (const item of order.items) {
            const stockResult = await Product.updateOne(
              {
                _id: item.product,
              },
              {
                $inc: {
                  stock: item.quantity,
                },
              },
              {
                session,
              }
            );

            if (stockResult.matchedCount !== 1) {
              throw new Error(
                `Could not restore stock for product ${item.product}`
              );
            }
          }
        });

      } finally {
        await session.endSession();
      }

      if (outcome === "notFound") {
        return res.status(404).json({
          message: "Order not found",
        });
      }

      if (outcome === "conflict") {
        return res.status(409).json({
          message: "Order status changed. Please refresh and try again.",
          currentStatus: order.status,
        });
      }

      if (outcome === "alreadyCancelled") {
        await order.populate("user", "name email");
        await order.populate("items.product");

        return res.status(200).json({
          message: "Order was already cancelled. Stock was not restored again.",
          order,
        });
      }

      await order.populate("user", "name email");
      await order.populate("items.product");

      return res.status(200).json({
        message: "Order cancelled and stock restored successfully.",
        order,
      });
    }

    // UPDATE OTHER STATUSES
    order = await Order.findOneAndUpdate(
      {
        _id: req.params.id,
        status: currentOrder.status,
      },
      {
        $set: { status },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!order) {
      const existingOrder = await Order.findById(req.params.id);

      if (!existingOrder) {
        return res.status(404).json({
          message: "Order not found",
        });
      }

      return res.status(409).json({
        message: "Order status changed. Please refresh and try again.",
        currentStatus: existingOrder.status,
      });
    }

    await order.populate("user", "name email");
    await order.populate("items.product");

    return res.status(200).json({
      message: "Order status updated successfully",
      order,
    });

  } catch (error) {
    console.error("Order status update error:", error);

    return res.status(500).json({
      message: error.message || "Failed to update order status",
    });
  }
});

// GET ONE ORDER — OWNER OR ADMIN
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("items.product");

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    const isOwner =
      order.user &&
      order.user._id.toString() === req.user._id.toString();

    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    return res.status(200).json(order);

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
