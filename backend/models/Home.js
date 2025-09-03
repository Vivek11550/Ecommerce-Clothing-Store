const mongoose = require("mongoose");
const { HOME_FIELDS } = require("../lib/constants");
const Schema = mongoose.Schema;

const fieldSchema = {
  small: { type: String, required: true },
  smallColor: { type: String, required: true },
  large: { type: String, required: true },
  largeColor: { type: String, required: true },
  link: {
    label: { type: String, required: true },
    address: { type: String, required: true },
    color: { type: String, required: true },
  },
  picture: { type: String, required: true },
};

const top = {
  [HOME_FIELDS.TOP.A1]: { type: fieldSchema, required: false },
  [HOME_FIELDS.TOP.B1]: { type: fieldSchema, required: false },
  [HOME_FIELDS.TOP.B2]: { type: fieldSchema, required: false },
  [HOME_FIELDS.TOP.B3]: { type: fieldSchema, required: false },
  [HOME_FIELDS.TOP.C1]: { type: fieldSchema, required: false },
};

const middle = {
  [HOME_FIELDS.MIDDLE.D1]: { type: fieldSchema, required: false },
};

const bottom = {
  [HOME_FIELDS.BOTTOM.E1]: { type: fieldSchema, required: false },
  [HOME_FIELDS.BOTTOM.F1]: { type: fieldSchema, required: false },
};

const Home = new Schema(
  {
    top: {
      type: top,
    },
    middle: {
      type: middle,
    },
    bottom: {
      type: bottom,
    },
    mainCorousel: {
      type: [
        {
          h1: { type: String, required: true },
          h1Color: { type: String },
          h2: { type: String, required: true },
          h2Color: { type: String },
          h3: { type: String, required: true },
          h3Color: { type: String },
          link: {
            label: { type: String, required: true },
            address: { type: String, required: true },
            color: { type: String },
          },
          picture: { type: String, required: true },
          status: { type: Boolean, default: true },
        },
      ],
    },
  },
  {
    collection: "Home",
    timestamps: true,
  }
);

module.exports = mongoose.model("Home", Home);
