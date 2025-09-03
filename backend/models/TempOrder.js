const mongoose = require("mongoose");
const { orderSchema } = require("./sub-schemas");
const Schema = mongoose.Schema;

const TempOrder = new Schema(
  {
    orderId: {     // razorpay order id
      type: String,
      required: true,
    },
    order: {
      type: orderSchema,
      required: true,
    },
  },
  {
    collection: "TempOrder",
    timestamps: true,
  }
);

module.exports = mongoose.model("TempOrder", TempOrder);
