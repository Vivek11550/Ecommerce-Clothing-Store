const ROLES = {
  USER: "User",
  ADMIN: "Admin",
};

const CATEGORY_LEVEL = {
  LEVEL1: "1",
  LEVEL2: "2",
  LEVEL3: "3",
};

const STATUS = {
  ACTIVE: "0",
  INACTIVE: "1",
  DELETED: "2",
};

const COUNTRY_NAME = "India";
ORDER_MAX_WEIGHT = 99;

MEDIA = {
  Category: {
    destination: "public/pictures/categories",
    resizeOptions: {
      width: 501,
      height: 668,
      fit: "cover",
    },
    pictures: { count: 1, fileSize: 0.5 * 1024 * 1024 },
    limits: { fileSize: 0.5 * 1024 * 1024 },
  },
  Gallery: {
    destination: "public/pictures/gallery",
    resizeOptions: {
      width: 501,
      height: 668,
      fit: "cover",
    },
    pictures: { count: 10, fileSize: 0.5 * 1024 * 1024 },
    limits: { fileSize: 0.5 * 1024 * 1024 },
  },
  Product: {
    destination: "public/pictures/products",
    resizeOptions: {
      width: 501,
      height: 668,
      fit: "cover",
    },
    pictures: { count: 20, fileSize: 0.5 * 1024 * 1024 },
    limits: { fileSize: 0.5 * 1024 * 1024 },
  },
  Home: {
    Banner: {
      destination: "public/pictures/home",
      resizeOptions: {
        fit: "cover",
      },
      pictures: { count: 1, fileSize: 0.5 * 1024 * 1024 },
      limits: { fileSize: 0.5 * 1024 * 1024 },
    },
    // Top: {
    //   A1: {
    //     destination: "public/pictures/home",
    //     resizeOptions: {
    //       // width: 505,
    //       // height: 457,
    //       fit: "cover",
    //     },
    //     pictures: { count: 1, fileSize: 0.5 * 1024 * 1024 },
    //     limits: { fileSize: 0.5 * 1024 * 1024 },
    //   },
    //   B1: {
    //     destination: "public/pictures/home",
    //     resizeOptions: {
    //       width: 505,
    //       height: 214,
    //       fit: "cover",
    //     },
    //     pictures: { count: 1, fileSize: 0.5 * 1024 * 1024 },
    //     limits: { fileSize: 0.5 * 1024 * 1024 },
    //   },
    //   B2: {
    //     destination: "public/pictures/home",
    //     resizeOptions: {
    //       width: 242,
    //       height: 214,
    //       fit: "cover",
    //     },
    //     pictures: { count: 1, fileSize: 0.5 * 1024 * 1024 },
    //     limits: { fileSize: 0.5 * 1024 * 1024 },
    //   },
    // },
    Slider: {
      destination: "public/pictures/home",
      resizeOptions: {
        width: 1899,
        height: 584,
        fit: "cover",
      },
      pictures: { count: 1, fileSize: 0.5 * 1024 * 1024 },
      limits: { fileSize: 0.5 * 1024 * 1024 },
    },
  },
  ContactUs: {
    destination: "public/pictures/contact-us",
    resizeOptions: {
      fit: "cover",
    },
    pictures: { count: 10, fileSize: 0.5 * 1024 * 1024 },
    files: { count: 1, fileSize: 0.5 * 1024 * 1024 },
    limits: { fileSize: 0.5 * 1024 * 1024 },
  },
};

const GENDER = {
  MALE: "M",
  FEMALE: "F",
};

const BODY = {
  TOP: "T",
  BOTTOM: "B",
  FULL: "F",
};

const MASTER_DATA_TYPE = {
  COLOR: "colors",
  STYLE: "styles",
  MATERIAL: "materials",
  SIZES: "sizes",
  TAX_CHARGES: "taxCharges",
  SHIPPING_ADDRESS: "shippingAddress",
  BILLING_ADDRESS: "billingAddress",
};

const PRODUCTS_PER_PAGE = 20;

const HOME_SECTIONS = {
  TOP: "top",
  MIDDLE: "middle",
  BOTTOM: "bottom",
};

const HOME_FIELDS = {
  TOP: {
    A1: "A1",
    B1: "B1",
    B2: "B2",
    B3: "B3",
    C1: "C1",
  },
  MIDDLE: {
    D1: "D1",
  },
  BOTTOM: {
    E1: "E1",
    F1: "F1",
  },
};

const SHIPMENT_STATUS = Object.freeze({
  SHIPPED: 6,
  DELIVERED: 7,
  CANCELED: 8,
  RTO_INITIATED: 9,
  RTO_DELIVERED: 10,
  LOST: 12,
  PICKUP_ERROR: 13,
  RTO_ACKNOWLEDGED: 14,
  PICKUP_RESCHEDULED: 15,
  CANCELLATION_REQUESTED: 16,
  OUT_FOR_DELIVERY: 17,
  IN_TRANSIT: 18,
  OUT_FOR_PICKUP: 19,
  PICKUP_EXCEPTION: 20,
  UNDELIVERED: 21,
  DELAYED: 22,
  PARTIAL_DELIVERED: 23,
  DESTROYED: 24,
  DAMAGED: 25,
  FULFILLED: 26,
  PICKUP_BOOKED: 27,
  REACHED_AT_DESTINATION_HUB: 38,
  MISROUTED: 39,
  RTO_NDR: 40,
  RTO_OFD: 41,
  PICKED_UP: 42,
  SELF_FULFILLED: 43,
  DISPOSED_OFF: 44,
  CANCELLED_BEFORE_DISPATCHED: 45,
  RTO_IN_INTRANSIT: 46,
  QC_FAILED: 47,
  REACHED_WAREHOUSE: 48,
  CUSTOM_CLEARED: 49,
  IN_FLIGHT: 50,
  HANDOVER_TO_COURIER: 51,
  SHIPMENT_BOOKED: 52,
  IN_TRANSIT_OVERSEAS: 54,
  CONNECTION_ALIGNED: 55,
  REACHED_OVERSEAS_WAREHOUSE: 56,
  CUSTOM_CLEARED_OVERSEAS: 57,
  BOX_PACKING: 59,
  PROCESSED_AT_WAREHOUSE: 68,
  FC_ALLOCATED: 60,
  PICKLIST_GENERATED: 61,
  READY_TO_PACK: 62,
  PACKED: 63,
  FC_MANIFEST_GENERATED: 67,
  HANDOVER_EXCEPTION: 71,
  PACKED_EXCEPTION: 72,
  RTO_LOCK: 75,
  UNTRACEABLE: 76,
  ISSUE_RELATED_TO_THE_RECIPIENT: 77,
  REACHED_BACK_AT_SELLER_CITY: 78,
});
const MAX_TRENDY_PRODUCT = 12;

const SORT = {
  BEST_SELLER: "best-seller",
  TOP_RATED: "customer-ratings",
  PRICE_ASC: "price-asc",
  PRICE_DESC: "price-desc",
};

const PRICE_FILTER_OPT = [500, 1000, 1500, 2000, 3000, 4000, 5000];

const ORDER_TAB_TYPE = {
  COMPLETED: "completed",
  INCOMPLETED: "incompleted",
};

const ORDER_STATUS = {
  NEW: "Order Placed",
  ORDERED: "Processing Order",
  AWB_ASSIGNED: "Shipment Created",
  PICKUP_SCHEDULED: "Pickup scheduled",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out For Delivery",
  DELIVERED: "Delivered",
  CANCELED: "Cancelled",
  REFUNDED: "Refunded",
};

DELIVERY_CHARGE = 50;

TOP_SELLING_PRODUCT_COUNT = 10;

const SMS_TYPE = {
  OTP: "otp",
  ORDER_PLACED: "order placed",
  ORDER_DELIVERED: "order delivered",
  ORDER_CANCELLED: "order cancelled",
};

const PRICE_RANGE_MAX = 15000;

module.exports = {
  ROLES,
  CATEGORY_LEVEL,
  MEDIA,
  STATUS,
  GENDER,
  BODY,
  MASTER_DATA_TYPE,
  PRODUCTS_PER_PAGE,
  HOME_SECTIONS,
  HOME_FIELDS,
  COUNTRY_NAME,
  SHIPMENT_STATUS,
  MAX_TRENDY_PRODUCT,
  SORT,
  PRICE_FILTER_OPT,
  ORDER_TAB_TYPE,
  ORDER_STATUS,
  ORDER_MAX_WEIGHT,
  DELIVERY_CHARGE,
  TOP_SELLING_PRODUCT_COUNT,
  SMS_TYPE,
  PRICE_RANGE_MAX,
};
