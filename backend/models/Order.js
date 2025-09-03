const mongoose = require("mongoose");
const { orderSchema } = require("./sub-schemas");
const Schema = mongoose.Schema;

const Order = new Schema(orderSchema, {
  collection: "Order",
  timestamps: true,
});

module.exports = mongoose.model("Order", Order);
