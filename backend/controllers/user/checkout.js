const Razorpay = require("razorpay");
const puppeteer = require("puppeteer");
const crypto = require("crypto");
const axios = require("axios");
const TempOrder = require("../../models/TempOrder");
const Cart = require("../../models/Cart");
const {
  STATUS,
  ORDER_STATUS,
  ORDER_MAX_WEIGHT,
  DELIVERY_CHARGE,
  SMS_TYPE,
} = require("../../lib/constants");
const Promotion = require("../../models/Promotion");
const { v4: uuidv4 } = require("uuid");
const Order = require("../../models/Order");
const { log } = require("../../services/logger");
const Product = require("../../models/Product");
const Transaction = require("../../models/Transaction");
const { createOrderAdhoc } = require("./shiprocket");
const User = require("../../models/User");
const {
  readHTMLFile,
  getFormattedDateAndTime,
  isCouponAlreadyUsed,
  getFormattedPicURL,
  constructProductLink,
  getFormattedDate,
  calculateTaxes,
} = require("../../lib/util");
const handlebars = require("handlebars");
const nodemailer = require("nodemailer");
const Settings = require("../../models/Settings");
const { getServiceableCouriersApi } = require("../../lib/api-shiprocket");
const MasterData = require("../../models/Settings");
const fs = require("fs");
const path = require("path");
const { sendSMS } = require("../../services/sms");
const mailClient = require("../../config/mailConfig");

const razorpay = new Razorpay({
  key_id: process.env.RAZORRPAY_KEY_ID,
  key_secret: process.env.RAZORRPAY_KEY_SECRET,
});

const getCartOrders = async (req, res, next) => {
  try {
    const userId = req.userData?._id;
    const { selected = false, estimated_date = false } = req.query; // only selected
    const { itemState, promoCode, couponId, shippingAddress, billingAddress } =
      req.body || {};

    if (
      estimated_date &&
      (!shippingAddress || !billingAddress ? true : false)
    ) {
      // for paynet page api call
      return next({
        message: "Shipping and billing address is required.",
        status: 400,
      });
    }

    const cartItems = await Cart.find({ userId })
      .populate({
        path: "productId",
        populate: [
          { path: "l1_category", model: "Category" },
          { path: "l2_category", model: "Category" },
          { path: "l3_category", model: "Category" },
        ],
      })
      .lean()
      .exec();

    if (!cartItems || cartItems.length === 0) {
      req.successResponse = {
        message: "No cart orders found.",
        data: null,
      };
      return next();
    }

    const cartItemsFormatted = [];
    let totalMRP = 0;
    let totalDiscountOnMRP = 0;
    const selectedProducts = [];

    for (const item of cartItems) {
      const product = item.productId;
      if (!product?._id || product.status === STATUS.DELETED) {
        await Cart.findByIdAndDelete(item._id);
        continue;
      } else if (product.status !== STATUS.ACTIVE) {
        continue;
      }

      const state = itemState?.find((s) => s.itemId === String(item._id));
      if (state) {
        item.quantity = state.quantity;
        item.isSelected = state.isSelected;
      } else {
        item.isSelected = true;
      }

      const variant = product.variants.find(
        (v) => v.size === item.size && v.color.value === item.color.value
      );

      let inventory = 0;
      let mrp = 0;
      let discountPercent = 0;
      let discountAmt = 0;
      let sellingPrice = 0;
      let totalAmount = 0;
      let isVariantAvl = false;

      if (variant) {
        isVariantAvl = true;
        inventory = variant.quantity - variant.soldQuantity;
        inventory = inventory > 0 ? inventory : 0;
        mrp = variant.mrp || 0;
        discountPercent = variant.discount || 0;
        discountAmt = (discountPercent * mrp) / 100;
        sellingPrice = variant.sellingPrice;
        totalAmount = sellingPrice * item.quantity;
      }

      const canSelectForOrder =
        inventory >= item.quantity ? item.isSelected : false;

      if (selected && !canSelectForOrder) {
        // if frontend want only selected items and this item can not selected
        continue;
      }

      if (canSelectForOrder) {
        totalMRP += mrp * item.quantity;
        totalDiscountOnMRP += discountAmt * item.quantity;
      }
      cartItemsFormatted.push({
        itemId: item._id,
        productId: product._id,
        title: product.title,
        slug: product.slug,
        size: item.size,
        color: item.color,
        pictures: getFormattedPicURL(product.pictures[0]),
        quantity: item.quantity,
        inventory: inventory,
        mrp,
        discountPercent,
        discountAmt,
        sellingPrice,
        totalAmount,
        isVariantAvl,
        isSelected: canSelectForOrder,
        link: constructProductLink(item.productId),
      });

      if (canSelectForOrder) {
        selectedProducts.push({ product, quantity: item.quantity });
      }
    }

    let couponDiscount = 0;
    let couponErrMsg = "";
    let appliedPromo = null;

    if (promoCode) {
      const coupon = await Promotion.findOne({
        promoCode: promoCode,
        status: STATUS.ACTIVE,
        startDate: { $lte: new Date() },
        $or: [{ endDate: null }, { endDate: { $gte: new Date() } }],
      }).lean();

      if (!coupon) {
        couponErrMsg = "No valid coupon found for this promo code";
      } else if (coupon.totalPromotions <= coupon?.utilizedBy?.length) {
        couponErrMsg = `This coupon has reached its maximum usage limit and is no longer available.`;
      } else if (coupon?.minPurchase > totalMRP - totalDiscountOnMRP) {
        couponErrMsg = `Your cart item value need to be more than ₹${coupon?.minPurchase} to avail the offer.`;
      } else if (isCouponAlreadyUsed(coupon, userId)) {
        couponErrMsg = "Coupon has already been used by you";
      } else {
        appliedPromo = coupon;
        couponDiscount = Math.min(
          (appliedPromo.discount / 100) * (totalMRP - totalDiscountOnMRP),
          appliedPromo.maxDiscount
        );
      }
      // if appliedPromo = null ; means there is error in applying coupon
      // 1. if no req.body.couponId menas user is applying coupon first time , then return error .
      if (!appliedPromo && !couponId) {
        return next({
          error: 401,
          message: couponErrMsg,
        });
      }
      // 2. if !appliedPromo && couponId (ie. cart item value is decreased because of other changes ), show msg only
    }

    const deliveryCharge = totalMRP > 0 ? DELIVERY_CHARGE : 0;
    const totalSaving = totalDiscountOnMRP + couponDiscount;
    const subTotal = totalMRP - totalSaving;
    const effectivePrice = Math.round(subTotal + deliveryCharge);

    const priceData = {
      mrp: totalMRP,
      discountOnMrp: totalDiscountOnMRP,
      discountOnCoupon: couponDiscount,
      totalSaving,
      subTotal,
      deliveryCharges: deliveryCharge,
      effectivePrice,
    };

    const appliedCoupon = appliedPromo
      ? {
          _id: appliedPromo._id,
          promoCode: appliedPromo.promoCode,
        }
      : null;

    let estimateDeliveryDate = "";
    if (estimated_date) {
      let totalWeight = 0, // in kg
        maxLength = 0,
        maxWidth = 0,
        maxHeight = 0;

      for (const item of selectedProducts) {
        const product = item.product;
        const quantity = item.quantity || 1;

        totalWeight += ((product.dimensions.weight || 0) * quantity) / 1000; // to kg
        maxLength = Math.max(maxLength, product.dimensions.length || 0);
        maxWidth = Math.max(maxWidth, product.dimensions.width || 0);
        maxHeight = Math.max(
          maxHeight,
          product.dimensions.height * quantity || 0
        );
      }
      if (
        totalWeight > ORDER_MAX_WEIGHT ||
        (maxLength * maxWidth * maxHeight) / 5000 > ORDER_MAX_WEIGHT
      ) {
        return next({
          message:
            "Your cart exceeds the maximum allowed weight. Please remove some items to proceed.",
          status: 400, // no other status code should be 400 in this controller,
        });
      }

      const settings = await Settings.findOne();
      if (!settings || !settings.shippingAddress?.pin_code) {
        return next({
          status: 404,
          message: "Cannot place order, Please contact support!",
        });
      }

      const pickup_postcode = settings?.shippingAddress?.pin_code;
      const delivery_postcode = Number(shippingAddress?.zip);
      const courierResponse = await getServiceableCouriersApi(
        String(totalWeight),
        maxLength,
        maxWidth,
        maxHeight,
        pickup_postcode,
        delivery_postcode
      );

      if (courierResponse.error) {
        return next({ status: 401, message: courierResponse.message });
      }

      const deliveryDays = courierResponse.data.estimated_delivery_days;
      const days = new Date().getDate() + Number(deliveryDays) + 1;

      estimateDeliveryDate = new Date().setDate(days);
    }

    req.successResponse = {
      message: "Cart orders retrieved successfully!",
      data: {
        cartItems: cartItemsFormatted,
        priceData,
        appliedCoupon,
        estimateDeliveryDate,
        ...(couponErrMsg ? { couponRemovalMsg: couponErrMsg } : {}),
      },
    };
    return next();
  } catch (error) {
    return next({
      message: error.message || "An error occurred while getting cart orders.",
      status: 500,
    });
  }
};

const generatedSignature = (orderId, razorpayPaymentId) => {
  const keySecret = process.env.RAZORRPAY_KEY_SECRET;

  return crypto
    .createHmac("sha256", keySecret)
    .update(orderId + "|" + razorpayPaymentId)
    .digest("hex");
};

const createOrder = async (req, res, next) => {
  try {
    const userId = req.userData?._id;
    const {
      cartOrders,
      appliedCoupon,
      shippingAddress,
      billingAddress,
      estimateDeliveryDate,
      total,
    } = req.body;
    // const DELIVERY_CHARGE = 100;
    const cartItems = await Cart.find({ userId })
      .populate("productId")
      .lean()
      .exec();

    if (!cartItems || !cartItems.length) {
      return next({
        message: "No product found in cart to order.",
        error: 400,
      });
    }

    if (!shippingAddress || !billingAddress) {
      return next({
        message: "Shipping and billing address is required.",
        status: 400,
      });
    }

    const cartItemsFormatted = [];
    let totalMRP = 0;
    let totalDiscountOnMRP = 0;

    for (const cartOrder of cartOrders) {
      if (!cartOrder.isSelected) continue;
      const cartItem = cartItems.find(
        (c) => c._id.toString() === cartOrder.itemId
      );
      if (!cartItem) {
        return next({
          message: `Item with id ${cartOrder.itemId} is not available in your cart.`,
          error: 400,
        });
      }

      const product = cartItem.productId;
      if (!product?._id || product.status !== STATUS.ACTIVE) {
        return next({
          message: `Item with id ${cartOrder.itemId} is not available to order.`,
          error: 400,
        });
      }

      const variant = product.variants.find(
        (v) =>
          v.size === cartItem.size && v.color.value === cartItem.color.value
      );
      if (!variant) {
        return next({
          message: `Selected Variant not found for item with id ${cartOrder.itemId}.`,
          error: 400,
        });
      }

      let inventory = variant.quantity - variant.soldQuantity;
      if (inventory < cartOrder.quantity || inventory <= 0) {
        return next({
          message: `Only ${inventory} quantity is available for item with id ${cartOrder.itemId}.`,
          error: 401,
        });
      }

      const mrp = variant.mrp;
      const discountPercent = variant.discount || 0;
      const discountAmt = (discountPercent * mrp) / 100;
      const sellingPrice = variant.sellingPrice;
      const totalAmount = sellingPrice * cartOrder.quantity;

      totalMRP += mrp * cartOrder.quantity;
      totalDiscountOnMRP += discountAmt * cartOrder.quantity;

      cartItemsFormatted.push({
        productId: product._id,
        title: product.title,
        picture: product.pictures[0],
        size: cartItem.size,
        color: cartItem.color,
        quantity: cartOrder.quantity,
        mrp,
        discountPercent,
        totalAmount,
        taxRate: product.taxRate,
        hsnNumber: product.hsnNumber || "",
      });
    }

    let couponDiscount = 0;
    let appliedPromo = null;

    if (appliedCoupon) {
      const coupon = await Promotion.findOne({
        _id: appliedCoupon._id,
        promoCode: appliedCoupon.promoCode,
        status: STATUS.ACTIVE,
        startDate: { $lte: new Date() },
        $or: [{ endDate: null }, { endDate: { $gte: new Date() } }],
      }).lean();

      let couponErrMsg = "";
      if (!coupon) {
        couponErrMsg = "No valid coupon found for applied promo code";
      } else if (coupon.totalPromotions <= coupon?.utilizedBy?.length) {
        couponErrMsg = `applied coupon has reached its maximum usage limit and is no longer available.`;
      } else if (coupon?.minPurchase > totalMRP - totalDiscountOnMRP) {
        couponErrMsg = `Your order item value need to be more than ₹${coupon?.minPurchase} to avail the offer.`;
      } else if (coupon?.utilizedBy?.length > 0) {
        const alreadyUsed = coupon.utilizedBy.some(
          (u) => u.userId === userId.toString()
        );
        if (alreadyUsed) {
          couponErrMsg = "Applied coupon has already been used by you";
        }
      } else {
        appliedPromo = {
          promotionId: coupon._id,
          promoCode: coupon.promoCode,
        };
        couponDiscount = Math.min(
          (coupon.discount / 100) * (totalMRP - totalDiscountOnMRP),
          coupon.maxDiscount
        );
      }

      if (!appliedPromo && couponErrMsg) {
        return next({
          error: 401,
          message: couponErrMsg,
        });
      }
    }
    const totalSaving = totalDiscountOnMRP + couponDiscount;
    const subTotal = totalMRP - totalSaving;

    const effectivePrice = Math.round(subTotal + DELIVERY_CHARGE);
    if (effectivePrice !== total) {
      return next({
        error: 401,
        message: "Total price mismatch. go to cart and try again to order.",
      });
    }

    const priceData = {
      mrp: totalMRP,
      discountOnMrp: totalDiscountOnMRP,
      discountOnCoupon: couponDiscount,
      deliveryCharges: DELIVERY_CHARGE,
      effectivePrice,
    };

    const order = await razorpay.orders.create({
      amount: priceData.effectivePrice * 100,
      currency: "INR",
      receipt: "receipt_" + Math.random().toString(36).substring(7),
    });

    const savedOrder = new TempOrder({
      orderId: order.id,
      order: {
        orderId: uuidv4(),
        userId,
        paymentId: "",
        tnxId: "",
        shippingAddress,
        billingAddress,
        estimateDeliveryDate: estimateDeliveryDate
          ? new Date(estimateDeliveryDate).toISOString()
          : "",
        orderItems: cartItemsFormatted,
        appliedCoupon: appliedCoupon ? appliedPromo : null,
        priceData,
      },
    });
    savedOrder.save();

    req.successResponse = {
      message: "Order created successfully!",
      data: order.id,
    };
    return next();
  } catch (error) {
    return next({
      message: error.message || "An error occurred while creating order.",
      status: 500,
    });
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const { orderId, paymentId, razorpaySignature } = req.body; // this orderId is of razorpay orderId
    const signature = generatedSignature(orderId, paymentId);
    if (signature !== razorpaySignature) {
      return next({
        message: `Payment Verification Failed`,
        status: 400,
      });
    }

    const payment = await razorpay.payments.fetch(paymentId);
    if (
      payment.status !== "captured" ||
      payment.order_id !== orderId ||
      payment.error_code
    ) {
      return next({
        message: "Payment Verification Failed, Please contact support.",
        status: 400,
      });
    }

    const tempOrder = await TempOrder.findOne({ orderId: payment.order_id })
      .lean()
      .exec();
    if (!tempOrder.order) {
      return next({
        message:
          "No order found with the provided payment ID, Please contact support.",
        status: 400,
      });
    }

    const tnxId = uuidv4();
    const updatedOrder = tempOrder.order;
    updatedOrder.paymentId = payment.id;
    updatedOrder.tnxId = tnxId;
    updatedOrder.orderStatuses = [
      {
        status: ORDER_STATUS.NEW,
        date: new Date().toISOString(),
      },
    ];

    const order = await Order.create(updatedOrder);

    await TempOrder.deleteOne({ orderId: payment.order_id });
    if (!order) {
      return next({
        message: "Order failed, Please contact support.",
        status: 400,
      });
    }

    const tnX = await Transaction.create({
      tnxId,
      paymentId: payment.id,
      userId: order.userId,
      amount: payment.amount / 100,
      status: payment.status,
      method: payment.method,
      metadata: {
        orderId: order._id,
      },
    });

    const data = {
      orderId: order.orderId,
      userPhone: req.userData.phone,
      totalAmt: order.priceData.effectivePrice,
      orderDate: getFormattedDateAndTime(order.orderDate),
      orderLink: `${process.env.FRONTEND_ADMIN_ORDER_LINK}?order=${order.orderId}`,
      userId: req.userData._id,
    };

    orderConfirmationEmailToUser(req.userData._id, order.orderId);
    orderConfirmationEmailToAdmin(data);
    orderConfirmationSms(req.userData._id, order.orderId);

    if (
      order?.appliedCoupon?.promotionId &&
      order.priceData.discountOnCoupon > 0
    ) {
      await Promotion.findByIdAndUpdate(
        order.appliedCoupon.promotionId,
        {
          $push: {
            utilizedBy: {
              userId: order.userId,
              transactionId: tnX._id,
            },
          },
        },
        {
          new: true,
        }
      );
    }
    await updateInventory(req, order);

    try {
      const userId = req.userData._id;
      const orderedProductIds = order.orderItems.map(
        (product) => product.productId
      );
      const deletedCartProducts = await Cart.deleteMany({
        userId,
        productId: { $in: orderedProductIds },
      });
      if (deletedCartProducts.deletedCount === 0) {
        log({
          level: "error",
          user: req?.userData?._id || "-",
          url: req?.method + ": " + req?.originalUrl,
          message: "Failed to delete the cart products",
        });
      }

      const settings = await Settings.findOne();
      if (!settings || !settings?.shippingAddress) {
        log({
          level: "error",
          user: req?.userData?._id || "-",
          url: req?.method + ": " + req?.originalUrl,
          message: "Failed to fetch the pickup location of the admin",
        });
      }

      const shippingAddress = settings?.shippingAddress;

      const createdOrder = await Order.findById(order._id)
        .populate("orderItems.productId")
        .lean();

      const shiprocketResponse = await createOrderAdhoc(
        createdOrder,
        shippingAddress
      );
      if (shiprocketResponse?.error) {
        log({
          level: "error",
          user: req?.userData?._id || "-",
          url: req?.method + ": " + req?.originalUrl,
          message: "Shiprocket Order Failed:" + shiprocketResponse.message,
        });
      }

      log({
        level: "info",
        user: "user",
        url: "Shiprocket-Order-Creation",
        message: "Shiprocket-Order-Creation: " + shiprocketResponse?.data,
      });
    } catch (err) {
      log({
        level: "error",
        user: req?.userData?._id || "-",
        url: req?.method + ": " + req?.originalUrl,
        message:
          "Shiprocket API Error: If money deducted and order not placed, contact support." +
          err,
      });
    }

    req.successResponse = {
      message: "Payment verified and order created successfully",
      data: {
        verified: true,
      },
    };
    return next();
  } catch (error) {
    return next({
      message:
        "Internal Server Error, if money deducted and order not placed please contact support.",
      status: 500,
    });
  }
};

const orderConfirmationEmailToUser = async (userId, orderId) => {
  try {
    const user = await User.findById(userId).lean();
    if (!user.email) {
      return;
    }
    const filePath = await generateInvoice(orderId);

    readHTMLFile(
      path.join(__dirname + "/../../templates/order-confirmation-user.html"),
      async function (readFileErr, html) {
        const template = handlebars.compile(html);
        const replacements = {
          name:
            `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
            user.email,
          orderId,
          shopLink: process.env.FRONTEND_HOME,
          supportEmail: process.env.SUPPORT_EMAIL,
        };
        const htmlToSend = template(replacements);

        try {
          await mailClient.sendMail({
            from: {
              address: process.env.EMAIL_FROM,
              name: "TrendyThreads",
            },
            to: [
              {
                email_address: {
                  address: user.email,
                  name: "Info",
                },
              },
            ],
            subject: "TrendyThreads: Order Placed",
            htmlbody: htmlToSend,
            attachments: [
              {
                content: fs.readFileSync(filePath, {
                  encoding: "base64",
                }),
                mime_type: "application/pdf",
                name: `${orderId}.pdf`,
              },
            ],
          });
        } catch (err) {
          if (err) {
            log({
              level: "error",
              user: userId,
              url: "orderConfirmationEmailToUser",
              message: err.message,
            });
          }
          return;
        }
      }
    );
  } catch (error) {
    log({
      level: "error",
      user: userId,
      url: "orderConfirmationEmailToUser",
      message: "orderConfirmationEmailToUser: " + error.message,
    });
  }
};

const orderConfirmationEmailToAdmin = (data) => {
  readHTMLFile(
    path.join(__dirname + "/../../templates/order-confirmation-admin.html"),
    async function (readFileErr, html) {
      const template = handlebars.compile(html);
      const replacements = {
        orderId: data.orderId,
        userPhone: data.userPhone,
        totalAmt: data.totalAmt,
        orderDate: data.orderDate,
        orderLink: data.orderLink,
        supportEmail: process.env.SUPPORT_EMAIL,
      };

      const htmlToSend = template(replacements);

      try {
        await mailClient.sendMail({
          from: {
            address: process.env.EMAIL_FROM,
            name: "TrendyThreads",
          },
          to: [
            {
              email_address: {
                address: process.env.INFO_EMAIL,
                name: "Info",
              },
            },
          ],
          subject: "TrendyThreads: New Order Placed.",
          htmlbody: htmlToSend,
        });
      } catch (err) {
        log({
          level: "error",
          user: data.userId || "",
          url: "orderConfirmationEmailToAdmin",
          message: err.message,
        });
        return;
      }
    }
  );
};

const updateInventory = async (req, order) => {
  try {
    for (const item of order.orderItems) {
      const product = await Product.findById(item.productId);
      if (!product) {
        log({
          level: "error",
          user: req?.userData?._id,
          url: req?.url,
          message: `UpdateInventory: Product with id ${item.productId} not found for order ID: 
                    ${order.orderId}`,
        });
        continue;
      }

      const variant = product.variants.find(
        (v) => v.size === item.size && v.color.value === item.color.value
      );
      if (!variant) {
        log({
          level: "error",
          user: req?.userData?._id,
          url: req?.url,
          message: `UpdateInventory: Variant for product with id ${item.productId} not found for order ID: 
                    ${order.orderId}`,
        });
        continue;
      }
      variant.soldQuantity = (variant.soldQuantity || 0) + item.quantity;
      await product.save();
    }
  } catch (error) {
    log({
      level: "error",
      user: req?.userData?._id,
      url: req?.url,
      message: `UpdateInventory: ${error.message}`,
    });
  }
};

const paymentFail = async (req, res, next) => {
  try {
    const { error } = req.body;
    const orderId = error?.metadata?.order_id;
    const paymentId = error?.metadata?.payment_id;

    if (!orderId || !paymentId) {
      return next({
        message: "Order Id and payment Id is required.",
        status: 400,
      });
    }

    const payment = await razorpay.payments.fetch(paymentId);
    const tempOrder = await TempOrder.findOne({ orderId }).lean().exec();
    await Transaction.create({
      tnxId: uuidv4(),
      paymentId: payment.id,
      userId: tempOrder?.order?.userId || req.userData?._id,
      amount: payment.amount / 100,
      status: payment.status,
      method: payment.method,
      metadata: {
        description: error.description,
        reason: error.reason,
      },
    });

    if (tempOrder) {
      await TempOrder.deleteOne({ orderId });
    }

    req.successResponse = {
      message: "Payment failure has been recorded.",
      data: "",
    };
    return next();
  } catch (error) {
    return next({
      message:
        "Internal Server Error, if money deducted and order not placed please contact support.",
      status: 500,
    });
  }
};

const removeTempOrder = async (req, res, next) => {
  try {
    const { razorpayOrderId } = req.params;
    if (!razorpayOrderId) {
      return next({
        message: "Remove Temp Order: Razorpay Order Id is required.",
        status: 400,
      });
    }

    const tempOrder = await TempOrder.findOneAndDelete({
      orderId: razorpayOrderId,
    });
    if (!tempOrder) {
      return next({
        message: "Remove Temp Order: Temporary order not found.",
        status: 404,
      });
    }

    req.successResponse = {
      message: "Temporary order removed successfully.",
      data: "",
    };
    return next();
  } catch (error) {
    return next({
      message: error.message || "Internal Server Error",
      status: 500,
    });
  }
};

const generateInvoice = async (orderId) => {
  try {
    if (!orderId) {
      throw new Error("Order Id is required.");
    }

    const order = await Order.findOne({
      orderId,
    })
      .populate("userId")
      .populate("orderItems.productId")
      .lean()
      .exec();

    if (!order) throw new Error("Order not found");

    const masterData = await MasterData.findOne().lean().exec();
    if (!masterData?.shippingAddress || !masterData?.billingAddress) {
      throw new Error("Error generating bill. Contact support.");
    }

    const printObj = {};
    printObj.invoiceId = order.tnxId;
    printObj.invoiceDate = getFormattedDate(new Date());

    printObj.orderId = order.orderId;
    printObj.orderDate = getFormattedDate(order.orderDate);
    printObj.gst = process.env.GSTIN;
    printObj.pan = process.env.PAN;

    printObj.shippingAddress = order.shippingAddress;
    printObj.billingAddress = order.billingAddress;
    printObj.billFrom = masterData.billingAddress;
    printObj.shipFrom = masterData.shippingAddress;

    printObj.orderItems = order.orderItems.map((item) => {
      const discountAmt = ((item.discountPercent || 0) * item.mrp) / 100;
      const sellingPrice = item.mrp - discountAmt;
      const taxabalAmt = (sellingPrice / (100 + item.taxRate)) * 100;
      const totalExcludingCoupon = item.totalAmount.toFixed(2);

      const { cgst, sgst, igst } = calculateTaxes(
        order.shippingAddress,
        order.billingAddress,
        item.taxRate,
        taxabalAmt
      );

      return {
        name: item.title,
        hsn: item.hsnNumber || "",
        quantity: item.quantity,
        mrp: item.mrp.toFixed(2),
        discountAmt: discountAmt.toFixed(2),
        taxabalAmt: taxabalAmt.toFixed(2),
        CGST: cgst,
        SGST: sgst,
        IGST: igst,
        cgstPercentage: item.taxRate / 2,
        sgstPercentage: item.taxRate / 2,
        igstPercentage: item.taxRate,
        totalExcludingCoupon,
      };
    });

    printObj.deliveryCharge = order.priceData.deliveryCharges.toFixed(2);
    printObj.discountOnCoupon = order.priceData.discountOnCoupon
      ? order.priceData.discountOnCoupon.toFixed(2)
      : 0;
    printObj.tnxId = order.tnxId;
    printObj.grandTotal = order.priceData.effectivePrice.toFixed(2);
    printObj.supportEmail = process.env.SUPPORT_EMAIL;

    return new Promise((resolve, reject) => {
      readHTMLFile(
        path.join(__dirname + "/../../templates/invoice.html"),
        async function (readFileErr, html) {
          const template = handlebars.compile(html);
          const replacements = {
            printObj: printObj,
          };

          const htmlFile = template(replacements);
          if (!fs.existsSync("invoice")) {
            fs.mkdirSync("invoice");
          }

          try {
            const filePath = await htmlToPdf(
              htmlFile,
              `invoice/${orderId}.pdf`,
              "A3",
              false
            );
            resolve(filePath);
          } catch (pdfError) {
            reject(new Error("Failed to generate PDF."));
          }
        }
      );
    });
  } catch (error) {
    log({
      level: "error",
      user: "-",
      url: "generateInvoice",
      message: `generateInvoice: ${error.message}`,
    });
    throw new Error(error.message);
  }
};

const orderConfirmationSms = async (userId, orderId) => {
  try {
    const user = await User.findById(userId).lean();
    if (!user) {
      log({
        level: "error",
        user: userId,
        url: "orderConfirmationEmailToUser",
        message: "orderConfirmationEmailToUser: " + error.message,
      });
    }
    const type = SMS_TYPE.ORDER_PLACED;
    const smsResponse = await sendSMS(user?.phone, orderId, type);

    if (!smsResponse?.success) {
      log({
        level: "error",
        user: userId,
        url: "orderConfirmationSms",
        message: "orderConfirmationSms: " + smsResponse?.message,
      });
    }

    log({
      level: "info",
      user: userId,
      url: "orderConfirmationSms",
      message: "orderConfirmationSms: " + smsResponse?.message,
    });
  } catch (error) {
    log({
      level: "error",
      user: userId,
      url: "orderConfirmationSms",
      message: "orderConfirmationSms: " + error.message,
    });
  }
};

module.exports = {
  getCartOrders,
  createOrder,
  verifyPayment,
  paymentFail,
  removeTempOrder,
  generateInvoice,
};

async function htmlToPdf(html, filepath, pageSize, isLandscape) {
  try {
    const browser = await puppeteer.launch({
      headless: "true",
      // executablePath: "/usr/bin/chromium-browser",
      args: ["--no-sandbox"],
    });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "domcontentloaded" });
    await page.emulateMediaType("screen");

    const pdf = await page.pdf({
      path: filepath,
      margin: {
        top: "0",
        right: "0",
        bottom: "0",
        left: "0",
      },
      printBackground: true,
      format: pageSize ? pageSize : "A4",
      landscape: isLandscape ? true : false,
    });

    await browser.close();
    return path.join(__dirname, `../../${filepath}`);
  } catch (e) {
    log({
      level: "error",
      user: "-",
      url: "htmlToPdf",
      message: `htmlToPdf: ${e.message}`,
    });
  }
}
