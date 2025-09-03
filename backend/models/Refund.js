const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const Refund = new Schema(
  {
    refundId: {
      type: String,
      required: true,
      unique: true,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    date: {
      type: String,
      required: true,
      default: new Date().toISOString(),
    },
    status: {
      type: String,
      required: true,
    },
    speedProcessed: {
      type: String,
      required: true,
    },
    notes: {
      adminId: String,
      phone: String,
    },
  },
  {
    collection: "Refund",
    timestamps: true,
  }
);

module.exports = mongoose.model("Refund", Refund);
