const Transaction = require("../../models/Transaction");
const Razorpay = require("razorpay");

const razorpay = new Razorpay({
  key_id: process.env.RAZORRPAY_KEY_ID,
  key_secret: process.env.RAZORRPAY_KEY_SECRET,
});

const getTransactions = async (req, res, next) => {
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

    const transactions = await Transaction.find()
      .limit(per_page)
      .skip(skip)
      .populate([{ path: "userId", select: "phone" }])
      .select(" tnxId userId amount  status method")
      .sort("createdAt")
      .lean()
      .exec();

    const totalCount = await Transaction.countDocuments();
    req.successResponse = {
      message: "Transactions retrieved successfully.",
      data: { transactions, totalCount },
    };

    return next();
  } catch (e) {
    return next({
      message: e.message || "An error occurred while fetching transactions.",
      status: 500,
    });
  }
};

const getTnxById = async (req, res, next) => {
  try {
    const { tnxId } = req.params;
    if (!tnxId) {
      return next({ status: 400, message: "Transaction ID is required." });
    }
    const tnx = await Transaction.findOne({ tnxId })
      .select("-__v -updatedAt")
      .populate("userId")
      // .populate("refunds")
      .lean()
      .exec();

    if (!tnx) {
      return next({ status: 404, message: "Transaction not found." });
    }

    req.successResponse = {
      message: "Transaction retrieved successfully.",
      data: tnx,
    };
    return next();
  } catch (error) {
    return next({ status: 500, message: "Server error" });
  }
};

module.exports = {
  getTransactions,
  getTnxById,
};
