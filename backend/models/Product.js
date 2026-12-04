const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    user: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  required: true
},
    name: {
      type: String,
      required: true,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    image: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    stock: {
      type: Number,
      default: 10,
      min: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (document, result) => {
        result.id = result._id.toString();
        delete result._id;
        delete result.__v;
        return result;
      },
    },
  }
);

module.exports = mongoose.model("Product", productSchema);