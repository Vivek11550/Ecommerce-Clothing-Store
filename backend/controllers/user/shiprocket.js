const {
  createShiprocketOrder,
  getServiceableCouriersApi,
} = require("../../lib/api-shiprocket");
const { COUNTRY_NAME, ORDER_STATUS } = require("../../lib/constants");
const Cart = require("../../models/Cart");
const Order = require("../../models/Order");
const Settings = require("../../models/Settings");
const Shiprocket = require("../../models/ShiprocketOrder");

const createOrderAdhoc = async (order, shippingAddress) => {
  try {
    let totalWeight = 0;
    let maxLength = 0;
    let maxWidth = 0;
    let totalHeight = 0;

    order.orderItems.forEach((item) => {
      const { dimensions } = item.productId;
      const quantity = item.quantity;

      totalWeight += ((dimensions.weight || 0) * quantity) / 1000;
      maxLength = Math.max(maxLength, dimensions.length || 0);
      maxWidth = Math.max(maxWidth, dimensions.width || 0);
      totalHeight += (dimensions.height || 0) * quantity;
    });

    if (maxLength === 1 && maxWidth === 1 && totalHeight === 1) {
      maxLength += 0.5;
      maxWidth += 0.5;
    }

    const orderPayload = {
      order_id: order.orderId, 
      order_date: new Date().toISOString(),
      pickup_location: shippingAddress.pickup_location,
      comment: "Order created via Razorpay verification",
      channel_id: "",
      billing_customer_name: order.billingAddress.fullName,
      billing_last_name: "",
      billing_address: order.billingAddress.address1,
      billing_address_2: order.billingAddress.address2,
      billing_city: order.billingAddress.city,
      billing_pincode: order.billingAddress.zip,
      billing_state: order.billingAddress.state,
      billing_country: COUNTRY_NAME,
      billing_phone: order.billingAddress.phone,
      billing_email: "",
      shipping_is_billing: false,
      shipping_customer_name: order.shippingAddress.fullName,
      shipping_last_name: "",
      shipping_address: order.shippingAddress.address1,
      shipping_address_2: order.shippingAddress.address2,
      shipping_city: order.shippingAddress.city,
      shipping_pincode: order.shippingAddress.zip,
      shipping_country: COUNTRY_NAME,
      shipping_state: order.shippingAddress.state,
      shipping_email: "",
      shipping_phone: order.shippingAddress.phone,
      order_items: order.orderItems.map((item) => ({
        name: item.title,
        sku: item.sku,
        units: item.quantity,
        selling_price: item.totalAmount,
        discount: 0,
        tax: item.tax || 0,
        hsn: item.hsn || 0,
      })),
      payment_method: "Prepaid",
      shipping_charges: 0,
      giftwrap_charges: 0,
      transaction_charges: 0,
      total_discount: 0,
      sub_total: order.priceData.effectivePrice,
      length: maxLength,
      breadth: maxWidth,
      height: totalHeight,
      weight: totalWeight,
    };

    if (
      !orderPayload.order_id ||
      !orderPayload.order_date ||
      !orderPayload.pickup_location ||
      !orderPayload.billing_customer_name ||
      !orderPayload.billing_address ||
      !orderPayload.billing_city ||
      !orderPayload.billing_pincode ||
      !orderPayload.billing_state ||
      !orderPayload.billing_country ||
      !orderPayload.billing_phone ||
      orderPayload.shipping_is_billing === undefined ||
      !orderPayload.order_items ||
      !Array.isArray(orderPayload.order_items) ||
      orderPayload.order_items.length === 0
    ) {
      return {
        error: true,
        message: "Mandatory order and billing fields are missing.",
      };
    }
    if (!orderPayload.shipping_is_billing) {
      if (
        !orderPayload.shipping_customer_name ||
        !orderPayload.shipping_address ||
        !orderPayload.shipping_city ||
        !orderPayload.shipping_pincode ||
        !orderPayload.shipping_state ||
        !orderPayload.shipping_country ||
        !orderPayload.shipping_phone
      ) {
        return {
          error: true,
          message: "Mandatory shipping fields are missing.",
        };
      }
    }

    const shiprocketResponse = await createShiprocketOrder(orderPayload);
    if (shiprocketResponse?.error === true) {
      return {
        error: true,
        message: "Failed to get response from shiprocket",
      };
    }
    const orderData = {
      shiprocket_orderId: shiprocketResponse?.data?.order_id,
      pickup: {
        pickup_location: orderPayload.pickup_location,
        pickup_pincode: shippingAddress.pin_code,
      },
      shipment_id: shiprocketResponse?.data?.shipment_id,
      dimensions: {
        length: orderPayload.length,
        breadth: orderPayload.breadth,
        height: orderPayload.height,
        weight: orderPayload.weight,
      },
      status: shiprocketResponse?.data?.status,
      status_code: shiprocketResponse?.data?.status_code,
    };
    const updatedOrder = await Shiprocket.create(orderData);

    const addShiprocketId = await Order.findByIdAndUpdate(
      order._id,
      {
        $set: {
          shiprocketId: updatedOrder._id,
          currentStatus: ORDER_STATUS.ORDERED,
        },
        $push: {
          orderStatuses: {
            status: ORDER_STATUS.ORDERED,
            date: new Date().toISOString(),
          },
        },
      },
      { new: true }
    );
    if (!updatedOrder || !addShiprocketId) {
      return {
        error: true,
        message: "Failed to update order with Shiprocket details",
      };
    }

    return { success: true, data: updatedOrder };
  } catch (error) {
    return { error: true, message: error.message };
  }
};

const getTopCouriers = async (req, res, next) => {
  try {
    const { userId, zip, items } = req.body;
    if (!zip || !userId) {
      return next({ status: 400, message: "Invalid input values" });
    }

    let cartItems = [];

    if (!Array.isArray(items) || items.length === 0) {
      cartItems = await Cart.find({ userId }).populate("productId");
    } else {
      const selectedItems = items.filter((item) => item.isSelected === true);
      const itemIds = selectedItems.map((item) => item.itemId);
      cartItems = await Cart.find({ _id: { $in: itemIds } }).populate(
        "productId"
      );
      cartItems = cartItems.map((cartItem) => {
        const matchingItem = selectedItems.find(
          (item) => item.itemId === cartItem._id.toString()
        );
        return matchingItem
          ? { ...cartItem.toObject(), quantity: matchingItem.quantity }
          : cartItem;
      });
    }

    if (!cartItems.length) {
      return next({ status: 404, message: "Cart items not found." });
    }

    let totalWeight = 0;
    let maxLength = 0,
      maxWidth = 0,
      maxHeight = 0;

    for (const item of cartItems) {
      const product = item.productId;
      const quantity = item.quantity || 1;

      if (!product || !product.dimensions) {
        return next({
          status: 404,
          message: "Product details missing for some items.",
        });
      }
      totalWeight += (product.dimensions.weight || 0) * quantity;
      maxLength = Math.max(maxLength, product.dimensions.length || 0);
      maxWidth = Math.max(maxWidth, product.dimensions.width || 0);
      maxHeight = Math.max(
        maxHeight,
        product.dimensions.height * quantity || 0
      );
    }

    const settings = await Settings.findOne();
    if (!settings || !settings.shippingAddress.pin_code) {
      return next({ status: 404, message: "Pickup postcode not found." });
    }

    const pickup_postcode = settings?.shippingAddress?.pin_code;
    const delivery_postcode = Number(zip);
    const response = await getServiceableCouriersApi(
      String(totalWeight),
      maxLength,
      maxWidth,
      maxHeight,
      pickup_postcode,
      delivery_postcode
    );

    if (response.error) {
      return next({ status: 400, message: response.message });
    }

    req.successResponse = {
      message: "Top 3 fastest couriers fetched successfully",
      data: response.data,
    };

    return next();
  } catch (error) {
    return next({
      status: 500,
      message: error.message || "Internal Server Error",
    });
  }
};

const checkIsDeliverable = async (req, res, next) => {
  try {
    let { pincode } = req.body;
    if (!pincode) {
      return next({
        status: 400,
        message: "Valid Pincode is required.",
      });
    }

    const settings = await Settings.findOne();
    if (!settings || !settings?.shippingAddress?.pin_code) {
      return next({
        status: 400,
        message: "Invalid data",
      });
    }

    const totalWeight = 1;
    const maxLength = 1;
    const maxWidth = 2;
    const maxHeight = 3;
    const pickup_postcode = settings?.shippingAddress?.pin_code;
    const delivery_postcode = pincode;

    const courierResponse = await getServiceableCouriersApi(
      String(totalWeight),
      maxLength,
      maxWidth,
      maxHeight,
      Number(pickup_postcode),
      Number(delivery_postcode)
    );

    if (courierResponse?.error) {
      req.successResponse = {
        message: "Delivery is not available for this pincode!",
        data: 0,
      };

      return next();
    }

    req.successResponse = {
      message: "Delivery is available for this pincode!",
      data: 1,
    };

    return next();
  } catch (error) {
    return next({
      status: 500,
      message:
        error.message || "Internal Server Error while checking serviceability.",
    });
  }
};

module.exports = { createOrderAdhoc, getTopCouriers, checkIsDeliverable };
