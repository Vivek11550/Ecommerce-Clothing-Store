const mongoose = require("mongoose");
const { pickupSchema, trackingSchema } = require("./sub-schemas");

const ShiprocketOrder = new mongoose.Schema(
  {
    shiprocket_orderId: {
      type: String,
      required: true,
      default: "",
    },
    pickup: pickupSchema,
    shipment_id: {
      type: String,
    },
    awb_code: {
      type: String,
    },
    courier_company_id: {
      type: Number,
    },
    courier_name: {
      type: String,
    },
    delivery_charges: {
      type: Number,
    },
    dimensions: {
      weight: {
        type: Number,
      },
      length: {
        type: Number,
      },
      breadth: {
        type: Number,
      },
      height: {
        type: Number,
      },
    },
    estimated_delivery_days: {
      type: String,
    },
    trackingStatus: { type: String }, // Latest tracking status
    trackingHistory: [trackingSchema],
    // quantity: {
    //   type: Number,
    //   min: 1,
    //   default: 1,
    // },
    status: { type: String }, // Overall status like "Processing", "Shipped", etc.
    status_code: { type: String },
  },
  {
    collection: "Cart",
    timestamps: true,
  }
);

module.exports = mongoose.model("ShiprocketOrder", ShiprocketOrder);
