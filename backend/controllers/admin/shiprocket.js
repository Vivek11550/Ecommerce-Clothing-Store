const {
  getPickupLocationApi,
  addPickupLocationApi,
  updateOrderPickupApi,
  generateAwbApi,
  requestShipmentPickupApi,
  generateLabelApi,
  generateManifestApi,
  getServiceableCouriersApi,
} = require("../../lib/api-shiprocket");
const Order = require("../../models/Order");
const Pickup = require("../../models/Pickup");
const ShiprocketOrder = require("../../models/ShiprocketOrder");
const Settings = require("../../models/Settings");
const { createOrderAdhoc } = require("../user/shiprocket");
const {
  ORDER_STATUS,
  SHIPMENT_STATUS,
  SMS_TYPE,
} = require("../../lib/constants");
const { log } = require("../../services/logger");
const {
  orderDeliveredEmailToUser,
  orderDeliveredEmailToAdmin,
} = require("./orders");

const createOrder = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return next({
        status: 400,
        message: "Valid Order ID is required.",
      });
    }

    const order = await Order.findOne({ orderId })
      .populate("shiprocketId")
      .populate("orderItems.productId");

    if (!order) {
      return next({
        status: 404,
        message: "Order not found.",
      });
    }

    if (order?.shiprocketId?.shiprocket_orderId) {
      return next({
        status: 404,
        message: "Shiprocket id for this order already exists",
      });
    }

    const settings = await Settings.findOne();
    if (!settings || !settings?.shippingAddress) {
      return next({
        status: 404,
        message:
          "Pickup Location doesn't exist . Please add a pickup location in the settings page",
      });
    }
    const shippingAddress = settings?.shippingAddress;
    const shiprocketResponse = await createOrderAdhoc(order, shippingAddress);

    if (shiprocketResponse?.error) {
      return next({ status: 400, message: shiprocketResponse.message });
    }

    req.successResponse = {
      message: "Shiprocket Order created",
      data: shiprocketResponse.data,
    };

    return next();
  } catch (error) {
    return next({
      status: 500,
      message:
        error.message ||
        "Internal Server Error while generating shiprocket order",
    });
  }
};

const getPickupLocation = async (req, res, next) => {
  try {
    const response = await getPickupLocationApi();

    if (response?.error) {
      return next({
        status: 400,
        message: "Failed to fetch pickup locations",
      });
    }
    const filteredData = response.data.map((location) => ({
      pickup_location: location.pickup_location,
      name: location.name,
      email: location.email,
      phone: location.phone,
      address: location.address,
      address_2: location.address_2,
      city: location.city,
      state: location.state,
      country: location.country,
      pin_code: location.pin_code,
    }));
    req.successResponse = {
      message: "Fetched all pickup location",
      data: filteredData,
    };
    return next();
  } catch (error) {
    return next({
      status: 500,
      message: error.message || "Internal Server Error",
    });
  }
};

const addPickupLocation = async (req, res, next) => {
  try {
    const {
      pickup_location,
      name,
      email,
      phone,
      address,
      address_2,
      city,
      state,
      country,
      pin_code,
    } = req.body;
    if (
      !pickup_location ||
      !name ||
      !email ||
      !phone ||
      !address ||
      !city ||
      !state ||
      !country ||
      !pin_code
    ) {
      return next({
        status: 400,
        message: "Required fields is missing.",
      });
    }

    const response = await addPickupLocationApi(req.body);

    if (response?.error) {
      return next({
        status: 400,
        message: "Failed to add pickup location",
      });
    }
    await Pickup.deleteMany({});
    const newPickup = new Pickup({
      pickup_location,
      name,
      email,
      phone,
      address,
      address_2,
      city,
      state,
      country,
      pin_code,
    });

    const savedPickup = await newPickup.save();

    req.successResponse = {
      message: "Picup Location added successfully",
      data: savedPickup,
    };
    return next();
  } catch (error) {
    return next({
      status: 500,
      message: error.message || "Internal Server Error",
    });
  }
};

const updateOrderPickup = async (req, res, next) => {
  try {
    const { order_ids, pickup_location } = req.body;

    if (
      !Array.isArray(order_ids) ||
      order_ids.length === 0 ||
      !pickup_location
    ) {
      return next({
        status: 400,
        message: "Valid Order IDs (array) and Pickup Location are required.",
      });
    }

    const response = await updateOrderPickupApi(order_ids, pickup_location);

    if (response.error) {
      return next({
        status: 400,
        message: response.message || "Failed to update pickup location.",
      });
    }

    req.successResponse = {
      message: "Pickup location updated successfully.",
      data: pickup_location,
    };

    return next();
  } catch (error) {
    return next({
      status: 500,
      message:
        error.message ||
        "Internal Server Error while updating pickup location.",
    });
  }
};

const generateAwb = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return next({
        status: 400,
        message: "Valid Order ID is required.",
      });
    }

    const order = await Order.findOne({ orderId }).populate("shiprocketId");
    if (!order) {
      return next({
        status: 404,
        message: "Order not found.",
      });
    } else if (!order.shiprocketId) {
      return next({
        status: 404,
        message: "Shiprocket order not found.",
      });
    }

    const totalWeight = order?.shiprocketId?.dimensions?.weight;
    const maxLength = order?.shiprocketId?.dimensions?.length;
    const maxWidth = order?.shiprocketId?.dimensions?.breadth;
    const maxHeight = order?.shiprocketId?.dimensions?.height;
    const pickup_postcode = order?.shiprocketId?.pickup?.pickup_pincode;
    const delivery_postcode = order?.shippingAddress?.zip;

    if (
      !pickup_postcode ||
      !delivery_postcode ||
      !totalWeight ||
      !maxLength ||
      !maxWidth ||
      !maxHeight
    ) {
      return next({
        status: 400,
        message: "Courier generation details are required.",
      });
    }

    const courierResponse = await getServiceableCouriersApi(
      String(totalWeight),
      maxLength,
      maxWidth,
      maxHeight,
      Number(pickup_postcode),
      Number(delivery_postcode)
    );

    if (courierResponse?.error) {
      return next({ status: 400, message: courierResponse.message });
    }

    const shiprocketOrder = await ShiprocketOrder.findByIdAndUpdate(
      order.shiprocketId._id,
      {
        courier_company_id: courierResponse.data.courier_company_id,
        courier_name: courierResponse.data.courier_name,
        estimated_delivery_days: courierResponse.data.estimated_delivery_days,
        delivery_charges: courierResponse.data.freight_charge,
      },
      { new: true }
    );

    if (!shiprocketOrder) {
      return next({
        status: 500,
        message: "Failed to update Shiprocket order details.",
      });
    }

    const { shipment_id, courier_company_id } = shiprocketOrder;

    if (!shipment_id || !courier_company_id) {
      return next({
        status: 400,
        message: "Shipment ID and Courier ID are required for AWB generation.",
      });
    }

    const response = await generateAwbApi(shipment_id, courier_company_id);
    if (response?.error) {
      return next({
        status: 400,
        message: response.message || "Failed to generate AWB.",
      });
    }

    shiprocketOrder.awb_code = response.data.awb_code;
    order.currentStatus = ORDER_STATUS.AWB_ASSIGNED;
    order.orderStatuses.push({
      status: ORDER_STATUS.AWB_ASSIGNED,
      date: new Date().toISOString(),
    });

    await order.save();
    await shiprocketOrder.save();

    req.successResponse = {
      message: "AWB generated successfully.",
      data: { awb_code: shiprocketOrder.awb_code },
    };

    return next();
  } catch (error) {
    return next({
      status: 500,
      message: error.message || "Internal Server Error while generating AWB.",
    });
  }
};

const generatePickupAndLabel = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return next({
        status: 400,
        message: "Valid Order ID is required.",
      });
    }

    const order = await Order.findOne({ orderId }).populate("shiprocketId");
    if (!order) {
      return next({
        status: 404,
        message: "Order not found.",
      });
    } else if (!order.shiprocketId) {
      return next({
        status: 404,
        message: "Shiprocket order not found.",
      });
    }

    const shiprocketOrder = await ShiprocketOrder.findById(
      order.shiprocketId._id
    );
    if (!shiprocketOrder) {
      return next({
        status: 404,
        message: "Shiprocket order reference not found.",
      });
    }

    const shipmentId = shiprocketOrder.shipment_id;
    const payload = {
      shipment_id: [shipmentId],
    };
    if (!shipmentId) {
      return next({
        status: 400,
        message: "Shipment ID is required for pickup generation.",
      });
    }

    const response = await requestShipmentPickupApi(payload);

    if (response.error) {
      return next({
        status: 400,
        message: response.message || "Failed to generate pickup.",
      });
    }

    shiprocketOrder.pickup.pickup_scheduled_date =
      response.data.pickup_scheduled_date;
    shiprocketOrder.pickup.pickup_token_number =
      response.data.pickup_token_number;

    const manifestResponse = await generateManifestApi(payload);

    if (manifestResponse.error) {
      return next({
        status: 400,
        message: manifestResponse.message || "Manifest generation failed.",
      });
    }

    shiprocketOrder.pickup.manifest_url = manifestResponse.data;

    const labelResponse = await generateLabelApi(payload);
    if (labelResponse.error) {
      return next({
        status: 400,
        message: labelResponse.message || "Label generation failed.",
      });
    }

    shiprocketOrder.pickup.label_url = labelResponse.data;
    await shiprocketOrder.save();

    order.currentStatus = ORDER_STATUS.PICKUP_SCHEDULED;
    order.orderStatuses.push({
      status: ORDER_STATUS.PICKUP_SCHEDULED,
      date: new Date().toISOString(),
    });

    await order.save();

    req.successResponse = {
      message: "Pickup request successful. Manifest & Label generated.",
      data: {
        pickup_scheduled_date: shiprocketOrder.pickup.pickup_scheduled_date,
        manifest_url: shiprocketOrder.pickup.manifest_url,
        label_url: shiprocketOrder.pickup.label_url,
      },
    };

    return next();
  } catch (error) {
    return next({
      status: 500,
      message:
        error.message ||
        "Internal Server Error while requesting shipment pickup.",
    });
  }
};

const trackingUpdate = async (req, res) => {
  try {
    const { awb, shipment_status, shipment_status_id, scans } = req.body;

    if (!awb) {
      log({
        level: "error",
        user: "Shiprocket webhook",
        url: req.url,
        message: "AWB code is required",
      });
      return res.status(200).send("Webhook received");
    }

    const shiprocketOrder = await ShiprocketOrder.findOne({ awb_code: awb });
    const order = await Order.findOne({
      shiprocketId: shiprocketOrder._id,
    }).populate("userId");

    if (!shiprocketOrder || !order) {
      log({
        level: "error",
        user: "Shiprocket webhook",
        url: req.url,
        message: "AWB code is required",
      });
      return res.status(200).send("Webhook received");
    }

    shiprocketOrder.trackingStatus = shipment_status;
    shiprocketOrder.status_code = shipment_status_id;
    if (shipment_status_id === SHIPMENT_STATUS.SHIPPED) {
      order.currentStatus = ORDER_STATUS.SHIPPED;
      order.orderStatuses.push({
        status: ORDER_STATUS.SHIPPED,
        date: new Date().toISOString(),
      });
    }
    if (shipment_status_id === SHIPMENT_STATUS.DELIVERED) {
      order.currentStatus = ORDER_STATUS.DELIVERED;
      order.orderStatuses.push({
        status: ORDER_STATUS.DELIVERED,
        date: new Date().toISOString(),
      });

      const type = SMS_TYPE.ORDER_DELIVERED;
      const smsResponse = await sendSMS(
        order?.shippingAddress?.phone,
        order.orderId,
        type
      );
      if (!smsResponse?.success) {
        log({
          level: "error",
          user: `OrderId -${order.orderId}`,
          url: "orderDeliveredSms",
          message: "orderDeliveredSms: " + smsResponse?.message,
        });
      }
      log({
        level: "info",
        user: `OrderId -${order.orderId}`,
        url: "orderDeliveredSms",
        message: "orderDeliveredSms: " + smsResponse?.message,
      });

      await orderDeliveredEmailToUser(order?.userId, order?.orderId);
      const emailData = {
        orderId: order?.orderId,
        userPhone: order?.shippingAddress?.phone,
        customerEmail: order?.userId?.email,
        userId: order?.userId,
      };
      await orderDeliveredEmailToAdmin(emailData);
    }

    if (shipment_status_id === SHIPMENT_STATUS.RTO_INITIATED) {
      order.currentStatus = ORDER_STATUS.CANCELED;
      order.orderStatuses.push({
        status: ORDER_STATUS.CANCELED,
        date: new Date().toISOString(),
      });
      const type = SMS_TYPE.ORDER_CANCELLED;
      const smsResponse = await sendSMS(
        order?.shippingAddress?.phone,
        order.orderId,
        type
      );
      if (!smsResponse?.success) {
        log({
          level: "error",
          user: `OrderId -${order.orderId}`,
          url: "orderCancelledSms",
          message: "orderCancelledSms: " + smsResponse?.message,
        });
      }
      log({
        level: "info",
        user: `OrderId -${order.orderId}`,
        url: "orderCancelledSms",
        message: "orderCancelledSms: " + smsResponse?.message,
      });
    }
    if (shipment_status_id === SHIPMENT_STATUS.OUT_FOR_DELIVERY) {
      order.currentStatus = ORDER_STATUS.OUT_FOR_DELIVERY;
      order.orderStatuses.push({
        status: ORDER_STATUS.OUT_FOR_DELIVERY,
        date: new Date().toISOString(),
      });
    }

    await order.save();

    if (scans && scans.length > 0) {
      scans.forEach((scan) => {
        const existingEntry = shiprocketOrder.trackingHistory.find(
          (entry) =>
            entry.status === scan.status && entry.event_time === scan.date
        );

        if (!existingEntry) {
          shiprocketOrder.trackingHistory.push({
            status: scan.status,
            status_code: scan["sr-status"],
            timestamp: scan.date,
            location: scan.location,
          });
        }
      });
    }

    await shiprocketOrder.save();
    log({
      level: "info",
      user: "Webhook Success",
      url: req.url,
      message: "Success call from shiprocket",
    });
    return res.status(200).send("Webhook received");
  } catch (error) {
    log({
      level: "error",
      user: "Shiprocket webhook",
      url: req.url,
      message: "AWB code is required",
    });
    return res.status(200).send("Webhook received");
  }
};

module.exports = {
  getPickupLocation,
  addPickupLocation,
  updateOrderPickup,
  generateAwb,
  generatePickupAndLabel,
  trackingUpdate,
  createOrder,
};
