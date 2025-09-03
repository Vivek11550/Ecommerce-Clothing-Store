const Reviews = require("../../models/Review");
const Product = require("../../models/Product");

const getReviews = async (req, res, next) => {
  try {
    if (
      !req.query.hasOwnProperty("page") ||
      !req.query.hasOwnProperty("per_page")
    ) {
      return next({ status: 400, message: "Pagination is required." });
    }

    const page = parseInt(req.query.page);
    const per_page = req.query.per_page ? parseInt(req.query.per_page) : 10;
    const skip = (page - 1) * per_page;

    let query = {};

    if (req.query.productTitle) {
      const product = await Product.findOne({
        title: req.query.productTitle,
      }).select("_id");

      if (!product) {
        return next({ message: "Product not found", status: 404 });
      }

      query.productId = product._id;
    }

    if (req.query.rating) {
      query.rating = parseInt(req.query.rating);
    }

    if (req.query.status) {
      query.status = req.query.status;
    }

    let reviews = await Reviews.find(query)
      .limit(per_page)
      .skip(skip)
      .populate([
        { path: "user", select: "first_name last_name" },
        { path: "productId", select: "title" },
      ])
      .lean();

    const totalCount = await Reviews.countDocuments(query);

    req.successResponse = {
      message: "Reviews retrieved successfully.",
      data: { reviews, totalCount },
    };

    return next();
  } catch (e) {
    return next({
      status: 500,
      message: e.message || "Internal server error while fetching reviews.",
    });
  }
};

const getFilterProductTitle = async (req, res, next) => {
  try {
    const productIds = await Reviews.distinct("productId");

    const productTitles = await Product.find({
      _id: { $in: productIds },
    }).select("title _id");

    req.successResponse = {
      message: "Reviews retrieved successfully.",
      data: { productTitles },
    };

    return next();
  } catch (e) {
    return next({
      status: 500,
      message:
        e.message ||
        "Internal server error while fetching reviews product title.",
    });
  }
};

const updateReview = async (req, res, next) => {
  try {
    const { reviewId } = req.params;
    const { status } = req.body;

    if (!reviewId) {
      return res
        .status(404)
        .json({ error: true, message: "Review ID not found." });
    }

    const updateReview = await Reviews.findByIdAndUpdate(
      reviewId,
      { status },
      { new: true, runValidators: true }
    );

    req.successResponse = {
      message: "Reviews updated successfully.",
      data: updateReview,
    };

    return next();
  } catch (e) {
    return next({
      status: 500,
      message: e.message || "Internal server error while updating Reviews.",
    });
  }
};

module.exports = {
  getReviews,
  updateReview,
  getFilterProductTitle,
};
