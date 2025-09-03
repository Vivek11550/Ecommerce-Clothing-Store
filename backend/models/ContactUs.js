const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ContactUs = new Schema(
  {
    full_name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    pictures: {
      type: [String],
      required: false,
    },
    file: {
      type: String,
      required: false,
    },
  },
  {
    collection: "ContactUs",
    timestamps: true,
  }
);

module.exports = mongoose.model("ContactUs", ContactUs);