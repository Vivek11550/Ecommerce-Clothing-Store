require("dotenv").config({ path: __dirname + "/.env" });
const mongoose = require("mongoose");
mongoose.Promise = global.Promise;
const Product = require("./models/Product.js");

const productsIds = ["66c428a2017ab8bf79bf557a"];

const removeProducts = async () => {
  try {
    const result = await Product.deleteMany({
      productId: { $in: productsIds },
    });
    console.log(`Deleted ${result.deletedCount} product(s).`);

    process.exit();
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
};

const DB = process.env.DB;

mongoose.connect(DB).then(
  () => {
    console.log("Connected to database");
    removeProducts().then(() => mongoose.disconnect());
  },
  (err) => {
    console.log("error connecting database: ");
    console.log(err);
  }
);
