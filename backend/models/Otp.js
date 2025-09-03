const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const Otp = new Schema(
  {
    phone: {
      type: String,
      required: true,
    },
    email: {
      type: String,
    },
    otp: {
      type: String,
      required: true,
    },
    expireIn: {
      type: String,
      allowNull: false,
    },
  },
  {
    collection: "Otp",
    timestamps: true,
  }
);

module.exports = mongoose.model("Otp", Otp);
