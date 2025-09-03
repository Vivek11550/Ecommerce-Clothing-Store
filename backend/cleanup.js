require("dotenv").config({ path: __dirname + "/.env" });
const mongoose = require("mongoose");
const Cart = require("./models/Cart");
const Category = require("./models/Category");
const ContactUs = require("./models/ContactUs");
const Gallery = require("./models/Gallery");
const Home = require("./models/Home");
const Order = require("./models/Order");
const Otp = require("./models/Otp");
const Pickup = require("./models/Pickup");
const Product = require("./models/Product");
const Promotion = require("./models/Promotion");
const Refund = require("./models/Refund");
const Review = require("./models/Review");
const Settings = require("./models/Settings");
const ShiprocketOrder = require("./models/ShiprocketOrder");
const Subscription = require("./models/Subscription");
const Support = require("./models/Support");
const TempOrder = require("./models/TempOrder");
const Transaction = require("./models/Transaction");
const User = require("./models/User");

mongoose.Promise = global.Promise;

const modelsToClean = [
  Cart,
  Category,
  ContactUs,
  // Gallery,
  // Home,
  Order,
  Otp,
  Pickup,
  Product,
  Promotion,
  Refund,
  Review,
  Settings,
  ShiprocketOrder,
  Subscription,
  Support,
  TempOrder,
  Transaction,
  User,
];

const cleanUp = async () => {
  try {
    console.log("Cleaning up collections...");
    for (const model of modelsToClean) {
      const result = await model.deleteMany({});
      console.log(
        `Deleted ${result.deletedCount} records from ${model.modelName}.`
      );
    }
  } catch (e) {
    console.error("Error during cleanup:", e);
    process.exit(1);
  }
};

const DB = process.env.DB;

mongoose.connect(DB).then(
  () => {
    console.log("Connected to database");
    cleanUp().then(() => mongoose.disconnect());
  },
  (err) => {
    console.log("error connecting database: ");
    console.log(err);
  }
);
