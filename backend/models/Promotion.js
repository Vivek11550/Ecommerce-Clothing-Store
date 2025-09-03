const mongoose = require("mongoose");
const { STATUS } = require("../lib/constants");
const Schema = mongoose.Schema;

const Promotion = new Schema(
  {
    promoCode: {
      type: String,
      unique: true,
      required: true,
    },
    discount: {
      type: Number,
      required: true,
    },
    minPurchase: {
      type: Number,
      default: 0,
    },
    maxDiscount: {
      type: Number,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
    },
    description: {
      type: String,
      required: true,
    },
    totalPromotions: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      default: STATUS.ACTIVE,
      enum: STATUS,
      required: true
    },
    utilizedBy: [
      {
        userId: {
          type: String,
        },
        transactionId: {
          type: String,
        },
      },
    ],
  },
  {
    collection: "Promotion",
    timestamps: true,
  }
);

module.exports = mongoose.model("Promotion", Promotion);
