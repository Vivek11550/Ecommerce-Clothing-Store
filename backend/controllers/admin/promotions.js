const { STATUS } = require("../../lib/constants");
const Promotion = require("../../models/Promotion");

const addPromotion = async (req, res, next) => {
  try {
    const {
      promoCode,
      discount,
      minPurchase,
      maxDiscount,
      startDate,
      endDate,
      description,
      totalPromotions,
      status,
    } = req.body;

    if (
      !promoCode ||
      !discount ||
      !maxDiscount ||
      !startDate ||
      !description ||
      !totalPromotions
    ) {
      return next({ message: `Required fields are missing.`, status: 400 });
    }

    const parsedStartDate = new Date(startDate);
    if (isNaN(parsedStartDate.getTime())) {
      return next({ message: `Invalid start date format.`, status: 400 });
    }

    let parsedEndDate = undefined;
    if (endDate) {
      parsedEndDate = new Date(endDate);
      if (isNaN(parsedEndDate.getTime())) {
        return next({ message: `Invalid end date format.`, status: 400 });
      }
      if (parsedEndDate <= parsedStartDate) {
        return res
          .status(400)
          .json({ error: "End date must be later than start date." });
      }
    }

    const existingPromotion = await Promotion.findOne({
      promoCode,
      status: { $ne: STATUS.DELETED },
    });
    if (existingPromotion) {
      return next({ message: `Promo code already exists.`, status: 400 });
    }

    const newPromotion = new Promotion({
      promoCode,
      discount,
      minPurchase: minPurchase > 0 ? minPurchase : 0,
      maxDiscount,
      startDate: parsedStartDate.toISOString(),
      endDate: parsedEndDate ? parsedEndDate.toISOString() : null,
      description,
      totalPromotions,
      status: status === true ? STATUS.ACTIVE : STATUS.INACTIVE,
    });

    const savedPromotion = await newPromotion.save();

    req.successResponse = {
      message: "Promotion successfully added",
      data: savedPromotion,
    };

    return next();
  } catch (error) {
    return next({
      message: error.message || "An error occurred while adding promotion.",
      status: 500,
    });
  }
};

const getPromotions = async (req, res, next) => {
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

    const promotion = await Promotion.find({ status: { $ne: STATUS.DELETED } })
      .limit(per_page)
      .skip(skip)
      .sort("createdAt")
      .lean()
      .exec();

    const totalCount = await Promotion.countDocuments({
      status: { $ne: STATUS.DELETED },
    });

    req.successResponse = {
      message: "promotions retrieved successfully.",
      data: { promotion, totalCount },
    };

    return next();
  } catch (error) {
    return next({
      status: 500,
      message: error.message || "Internal server error while fetching Coupons.",
    });
  }
};

const deleteCoupon = async (req, res, next) => {
  try {
    const { couponId } = req.params;

    if (!couponId) {
      return next({ message: "Coupon ID is required.", status: 400 });
    }

    const coupon = await Promotion.findOneAndUpdate(
      { _id: couponId },
      { status: STATUS.DELETED },
      { new: true }
    );

    if (!coupon) {
      return next({
        message: "No coupon found with the provided Coupon ID.",
        status: 400,
      });
    }

    req.successResponse = {
      message: "Coupon deleted successfully!",
      data: coupon,
    };
    return next();
  } catch (error) {
    return next({
      message: error.message || "Internal Server Error while deleting coupon.",
      status: 500,
    });
  }
};

const getCouponById = async (req, res, next) => {
  try {
    const { couponId } = req.params;

    if (!couponId) {
      return next({ status: 400, message: "Coupon ID is required" });
    }

    const coupon = await Promotion.findOne({
      _id: couponId,
    })
      .select("-__v -updatedAt -createdAt")
      .lean()
      .exec();

    if (!coupon) {
      return next({ status: 404, message: "Coupon not found" });
    }

    req.successResponse = {
      message: "Coupon retrieved successfully.",
      data: coupon,
    };

    return next();
  } catch (error) {
    return next({
      message: error.message || "Internal Server Error while updating coupon.",
      status: 500,
    });
  }
};

const updateCoupon = async (req, res, next) => {
  try {
    const { couponId } = req.params;

    if (!couponId) {
      return next({ message: "Coupon ID is required.", status: 400 });
    }

    const {
      promoCode,
      description,
      discount,
      maxDiscount,
      minPurchase,
      startDate,
      endDate,
      totalPromotions,
      status,
    } = req.body;

    if (
      !promoCode ||
      !discount ||
      !maxDiscount ||
      !startDate ||
      !totalPromotions ||
      !description
    ) {
      return next({ status: 400, message: "Missing required fields." });
    }

    const changedData = {
      promoCode,
      discount,
      maxDiscount,
      minPurchase,
      startDate,
      endDate,
      totalPromotions,
      description,
      status: status === true ? STATUS.ACTIVE : STATUS.INACTIVE,
    };

    const newCoupon = await Promotion.findOneAndUpdate(
      { _id: couponId },
      changedData,
      {
        new: true,
      }
    );

    req.successResponse = {
      message: "Coupon updated successfully.",
      data: newCoupon,
    };
    return next();
  } catch (error) {
    return next({
      status: 500,
      message: error.message || "Internal server error while updating Coupon.",
    });
  }
};

module.exports = {
  addPromotion,
  getPromotions,
  deleteCoupon,
  getCouponById,
  updateCoupon,
};
