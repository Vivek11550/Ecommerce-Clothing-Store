const mongoose = require("mongoose");
const { addressSchema, adminPickupSchema } = require("./sub-schemas");
const Schema = mongoose.Schema;

const fieldSchema = {
  label: { type: String, required: true },
  value: { type: String, required: true },
};

const Settings = new Schema(
  {
    colors: {
      type: [fieldSchema],
    },
    materials: {
      type: [fieldSchema],
    },
    styles: {
      type: [fieldSchema],
    },
    sizes: {
      type: [fieldSchema],
    },
    taxCharges: {
      type: [
        {
          label: { type: String, required: true },
          value: { type: Number, required: true },
        },
      ],
    },

    shippingAddress: adminPickupSchema,
    billingAddress: addressSchema,
  },
  {
    collection: "MasterData",
    timestamps: true,
  }
);

module.exports = mongoose.model("Settings", Settings);
