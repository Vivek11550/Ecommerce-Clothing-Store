require("dotenv").config({ path: __dirname + "/.env" });
const mongoose = require("mongoose");
mongoose.Promise = global.Promise;
const User = require("./models/User.js");
const bcrypt = require("bcryptjs");

const register = async () => {
  try {
    const hashed = await bcrypt.hash("8087001312", 10);
    const user = new User({
      email: "bokarevk2001@gmail.com",
      password: hashed,
      first_name: "Vaibhav",
      last_name: "Bokare",
      phone: "9561157845",
      is_verified: true,
      role: "User",
      active: true,
    });
    const createdUser = await User.create(user);
    console.log(createdUser);
    process.exit();
  } catch (e) {
    console.log(e);
    process.exit();
  }
};

const DB = process.env.DB;

mongoose.connect(DB).then(
  () => {
    console.log("Connected to database");
    register();
  },
  (err) => {
    console.log("error connecting database: ");
    console.log(err);
  }
);
