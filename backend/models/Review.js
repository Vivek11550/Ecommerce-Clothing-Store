const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const { STATUS } = require("../lib/constants");

const Review = new Schema(
  {
    user: {
      type: String,
      required: true,
      ref: "User",
    },
    productId: {
      type: String,
      required: true,
      ref: "Product",
    },
    rating: {
      type: Number,
      required: true,
    },
    title: {
      type: String,
    },
    description: {
      type: String,
    },
    status: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  {
    collection: "Review",
    timestamps: true,
  }
);

module.exports = mongoose.model("Review", Review);
