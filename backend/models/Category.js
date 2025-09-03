const mongoose = require("mongoose");
const { CATEGORY_LEVEL, STATUS } = require("../lib/constants");
const Schema = mongoose.Schema;

const Category = new Schema(
  {
    uuid: {
      type: String,
      required: true,
      unique: true,
    },
    label: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: "",
      required: true,
    },
    l1_category: {
      type: String,
      validate: {
        validator: function (value) {
          //  l1_category is required when level is 2 or 3
          if (
            (this.level === CATEGORY_LEVEL.LEVEL2 ||
              this.level === CATEGORY_LEVEL.LEVEL3) &&
            !value
          ) {
            return false;
          }
          return true;
        },
        message: "l1_category is required for level 2 and 3 catorgy",
      },
      ref: "Category",
    },
    l2_category: {
      type: String,
      validate: {
        validator: function (value) {
          //  l2_category is required when level is 3
          if (this.level === CATEGORY_LEVEL.LEVEL3 && !value) {
            return false;
          }
          return true;
        },
        message: "l2_category is required for level 3 catorgy",
      },
      ref: "Category",
    },
    slug: {
      type: String,
      required: true,
    },
    picture: {
      type: String,
    },
    level: {
      type: String,
      required: true,
      enum: [
        CATEGORY_LEVEL.LEVEL1,
        CATEGORY_LEVEL.LEVEL2,
        CATEGORY_LEVEL.LEVEL3,
      ],
    },
    status: {
      type: String,
      required: true,
      default: STATUS.ACTIVE,
      enum: STATUS,
    },
  },
  {
    collection: "Category",
    timestamps: true,
  }
);

module.exports = mongoose.model("Category", Category);
