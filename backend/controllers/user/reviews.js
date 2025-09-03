const Product = require("../../models/Product");
const Review = require("../../models/Review");
const { log } = require("../../services/logger");

const addReview = async (req, res, next) => {
  try {
    const { rating, title, description, productId, user_id } = req.body;

    if (!rating || !productId || !user_id) {
      return next({
        message: "Missing required fields: Rating is mandatory.",
        status: 400,
      });
    }

    const hasReviewd = await Review.findOne({ user: user_id, productId });

    if (hasReviewd) {
      return next({
        message: "You have already reviewed this product.",
        status: 400,
      });
    }

    const reviews = new Review({
      productId,
      user: user_id,
      rating,
      title,
      description,
    });
    const newReview = await reviews.save();

    try {
      const product = await Product.findById(productId);
      const totalReviews = product.totalReviews || 0;
      const newAvgRating =
        (product.avgRating * totalReviews + rating) / (totalReviews + 1);

      await Product.findByIdAndUpdate(productId, {
        avgRating: newAvgRating,
        totalReviews: totalReviews + 1,
      });
    } catch (e) {
      log({
        level: "error",
        user: user_id,
        url: "newAvgRating",
        message: "error in updating avgRating: " || e.message,
      });
    }

    req.successResponse = {
      message: "Review successfully added",
      data: newReview,
    };

    return next();
  } catch (e) {
    return next({
      message: "Internal Server Error while adding review.",
      status: 500,
    });
  }
};

module.exports = {
  addReview,
};
