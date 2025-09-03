const mongoose = require("mongoose");
const { STATUS } = require("../lib/constants");
const Schema = mongoose.Schema;

const Product = new Schema(
  {
    productId: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
    },
    l1_category: {
      type: String,
      required: true,
      ref: "Category",
    },
    l2_category: {
      type: String,
      required: true,
      ref: "Category",
    },
    l3_category: {
      type: String,
      ref: "Category",
    },
    pictures: {
      type: [String],
      validate: (v) => Array.isArray(v) && v.length > 0,
    },
    details: {
      type: String,
      required: true,
    },
    taxRate: {
      type: Number,
      required: true,
    },
    variants: {
      type: [
        {
          color: {
            type: {
              label: {
                type: String,
                required: true,
              },
              value: {
                type: String,
                required: true,
              },
            },
            required: true,
          },
          size: {
            type: String,
            required: true,
          },
          material: {
            type: [String],
          },
          style: {
            type: [String],
          },
          quantity: {
            type: Number,
            required: true,
          },
          soldQuantity: {
            type: Number,
            required: true,
          },
          mrp: {
            type: Number,
            required: true,
          },
          discount: {
            type: Number, // in %
            required: true,
          },
          sellingPrice: {
            // (including tax)
            type: Number,
            required: true, // mrp - discountAMt
          },
        },
      ],
      validate: (v) => Array.isArray(v) && v.length > 0,
    },
    dimensions: {
      weight: {
        type: Number,
        required: true,
      },
      length: {
        type: Number,
        required: true,
      },
      width: {
        type: Number,
        required: true,
      },
      height: {
        type: Number,
        required: true,
      },
    },
    sizeChart: {
      type: [
        {
          label: {
            type: String,
            required: true,
          },
          value: {
            type: String,
            required: true,
          },
          properties: [
            {
              key: {
                type: String,
                required: true,
              },
              value: {
                type: Number,
                required: true,
              },
            },
          ],
        },
      ],
    },
    status: {
      type: String,
      required: true,
      default: STATUS.ACTIVE,
      enum: STATUS,
    },
    metaDescription: {
      type: String,
      default: "",
    },
    summary: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    avgRating: {
      type: Number,
      default: 0,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    hsnNumber: {
      type: String,
    },
  },
  {
    collection: "Product",
    timestamps: true,
  }
);

module.exports = mongoose.model("Product", Product);
