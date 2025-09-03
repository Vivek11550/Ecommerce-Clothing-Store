const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const Subscription = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
    },
  },
  {
    collection: "Subscription",
    timestamps: true,
  }
);

module.exports = mongoose.model("Subscription", Subscription);
