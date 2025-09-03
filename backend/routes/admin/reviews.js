const express = require("express");
const routes = express.Router();
const reviewsCtrl = require("../../controllers/admin/reviews");

// /api/admin/reviews

routes.get("/", reviewsCtrl.getReviews);
routes.put("/:reviewId", reviewsCtrl.updateReview);
routes.get("/productTitles", reviewsCtrl.getFilterProductTitle);

module.exports = routes;