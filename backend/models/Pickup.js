const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PickupSchema = new Schema(
  {
    pickup_location: {
      type: String,
      required: true,
      enum: ["Home", "Office", "Other"],
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    phone: {
      type: Number,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    address_2: {
      type: String,
    },
    city: {
      type: String,
      required: true,
    },
    state: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      required: true,
    },
    pin_code: {
      type: Number,
      required: true,
    },
    isSelected: {
      type: Boolean,
      default: false,
    },
  },
  { collection: "Pickup", timestamps: true }
);

module.exports = mongoose.model("Pickup", PickupSchema);
