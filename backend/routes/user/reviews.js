const express = require("express");
const routes = express.Router();
const userCtrl = require("../../controllers/user/reviews");

routes.post("/", userCtrl.addReview);


module.exports = routes;