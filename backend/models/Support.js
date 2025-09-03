const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const Support = new Schema(
  {
    issue: {
      type: String,
      required: true,
    },
    orderId: {
      type: String,
      required: true,
    },
    tnxID: {
      type: String,
    },
    phone: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    status: {
      type: Boolean,
      default: false,
      required: true,
    },
  },
  {
    collection: "Support",
    timestamps: true,
  }
);

module.exports = mongoose.model("Support", Support);
