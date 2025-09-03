const axios = require("axios");
const { buildQueryString } = require("./util");
const { log } = require("../services/logger");

let cachedToken = null;
let tokenExpiry = null;

async function getAuthToken() {
  if (cachedToken && tokenExpiry && new Date() < tokenExpiry) {
    return cachedToken;
  }

  try {
    const URL = process.env.SHIPROCKET_URL_AUTH;
    const response = await axios.post(URL, {
      email: process.env.SHIPROCKET_API_USER,
      password: process.env.SHIPROCKET_API_PASSWORD,
    });

    cachedToken = response.data.token;
    tokenExpiry = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000); //5 days expiry
    log({
      level: "info",
      user: "Unknown User",
      url: "getAuthToken()",
      message: "Returning shiprocket authentication token successfully",
    });
    return cachedToken;
  } catch (error) {
    log({
      level: "error",
      user: "Unknown User",
      url: "getAuthToken()",
      message: error,
    });
    throw new Error("Failed to authenticate with Shiprocket");
  }
}

const createShiprocketOrder = async (orderData) => {
  try {
    const token = await getAuthToken();
    const URL = process.env.SHIPROCKET_URL_CREATE_ORDER;
    const response = await axios.post(URL, orderData, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      error: true,
      message: error.message || "Failed to create shiprocket order",
    };
  }
};

const getPickupLocationApi = async () => {
  try {
    const token = await getAuthToken();
    const URL = process.env.SHIPROCKET_URL_GET_PICKUP_LOCATION;
    const response = await axios.get(URL, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const filteredAddresses = response.data.data.shipping_address.filter(
      (address) => address.phone_verified === 1
    );
    return {
      success: true,
      data: filteredAddresses,
    };
  } catch (error) {
    return {
      error: true,
      message: error.message || "Failed to fetch pickup location",
    };
  }
};

const addPickupLocationApi = async (data) => {
  try {
    const token = await getAuthToken();
    const URL = process.env.SHIPROCKET_URL_ADD_PICKUP_LOCATION;
    const response = await axios.get(URL, data, {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    });

    return {
      success: true,
      data: response.address,
    };
  } catch (error) {
    return {
      error: true,
      message: error.message || "Failed to add pickup location",
    };
  }
};

const updateOrderPickupApi = async (order_ids, pickup_location) => {
  try {
    const token = await getAuthToken();
    const URL = process.env.SHIPROCKET_URL_UPDATE_ORDER_PICKUP;

    await axios.post(
      URL,
      { order_id: order_ids, pickup_location },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return {
      success: true,
    };
  } catch (error) {
    return {
      error: true,
      message:
        error.response?.data?.message ||
        error.message ||
        "Failed to update pickup location.",
    };
  }
};

const getServiceableCouriersApi = async (
  totalWeight,
  maxLength,
  maxWidth,
  maxHeight,
  pickup_postcode,
  delivery_postcode
) => {
  try {
    const token = await getAuthToken();
    const URL = process.env.SHIPROCKET_URL_SERVICEABILITY;
    const payload = {
      cod: 0,
      weight: totalWeight,
      height: maxHeight,
      length: maxLength,
      breadth: maxWidth,
      pickup_postcode: pickup_postcode,
      delivery_postcode: delivery_postcode,
    };
    const queryString = buildQueryString(payload);
    const updatedUrl = `${URL}${queryString}`;
    const response = await axios.get(updatedUrl, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    if (
      response?.data?.status !== 200 &&
      response?.data?.status !== 202 &&
      response?.data?.message
    ) {
      return {
        error: true,
        message: response?.data?.message,
      };
    }

    const recommendedCourierId =
      response.data.data.recommended_courier_company_id;

    const recommendedCourier =
      response.data.data.available_courier_companies.find(
        (courier) => courier.courier_company_id === recommendedCourierId
      );

    if (!recommendedCourier) {
      const couriers = response.data.data.available_courier_companies;

      couriers.sort((a, b) => {
        const ratingA = a.rating ?? 0,
          ratingB = b.rating ?? 0;
        const freightA = a.freight_charge ?? Infinity,
          freightB = b.freight_charge ?? Infinity;

        if (ratingB !== ratingA) return ratingB - ratingA;

        return freightA - freightB;
      });

      recommendedCourier = couriers[0];
    }

    const courierDetails = {
      courier_name: recommendedCourier.courier_name,
      courier_company_id: recommendedCourier.courier_company_id,
      estimated_delivery_days: recommendedCourier.estimated_delivery_days,
      freight_charge: recommendedCourier.freight_charge,
    };

    return { success: true, data: courierDetails };
  } catch (error) {
    return {
      error: true,
      message: "Failed to fetch courier serviceability.",
    };
  }
};

const generateAwbApi = async (shipment_id, courier_company_id) => {
  try {
    const token = await getAuthToken();

    const URL = process.env.SHIPROCKET_URL_GENERATE_AWB;

    const response = await axios.post(
      URL,
      { shipment_id: shipment_id, courier_id: courier_company_id },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return {
      success: true,
      data: response.data.response.data,
    };
  } catch (error) {
    return {
      error: true,
      message:
        error.response?.data?.message ||
        error.message ||
        "Failed to generate awb code.",
    };
  }
};

const requestShipmentPickupApi = async (payload) => {
  try {
    const token = await getAuthToken();
    const URL = process.env.SHIPROCKET_URL_GENERATE_PICKUP;

    const response = await axios.post(URL, payload, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    return {
      success: true,
      data: response.data.response,
    };
  } catch (error) {
    return {
      error: true,
      message:
        error.response?.data?.message ||
        error.message ||
        "Failed to generate pickup",
    };
  }
};

const generateManifestApi = async (payload) => {
  try {
    const token = await getAuthToken();
    const URL = process.env.SHIPROCKET_URL_GENERATE_MANIFEST;

    const response = await axios.post(URL, payload, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    return {
      success: true,
      data: response.data.manifest_url,
    };
  } catch (error) {
    return {
      error: true,
      message:
        error.response?.data?.message ||
        error.message ||
        "Failed to generate manifest url",
    };
  }
};

const generateLabelApi = async (payload) => {
  try {
    const token = await getAuthToken();
    const URL = process.env.SHIPROCKET_URL_GENERATE_LABEL;

    const response = await axios.post(URL, payload, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    return {
      success: true,
      data: response.data.label_url,
    };
  } catch (error) {
    return {
      error: true,
      message:
        error.response?.data?.message ||
        error.message ||
        "Failed to generate label",
    };
  }
};

module.exports = {
  getAuthToken,
  createShiprocketOrder,
  getPickupLocationApi,
  addPickupLocationApi,
  updateOrderPickupApi,
  getServiceableCouriersApi,
  generateAwbApi,
  requestShipmentPickupApi,
  generateManifestApi,
  generateLabelApi,
};
