import { VariantType } from "./types/common-types";

export const COLORS = [
  { label: "White", value: "white" },
  { label: "Blue", value: "blue" },
  { label: "Green", value: "green" },
  { label: "Red", value: "red" },
  { label: "Black", value: "black" },
];

export const SIZES = [
  { label: "Extra Small", value: "xs" },
  { label: "Small", value: "sm" },
  { label: "Medium", value: "md" },
  { label: "Large", value: "lg" },
  { label: "XL", value: "xl" },
  { label: "XXL", value: "xxl" },
];

export const MATERIAL = [
  { label: "Cotton", value: "cotton" },
  { label: "Wool", value: "wool" },
  { label: "Polyester", value: "polyester" },
  { label: "Mix", value: "mix" },
];

export const STYLES = [
  { label: "Slim Fit", value: "slim fit" },
  { label: "Over Size", value: "over size" },
  { label: "Round Neck", value: "round neck" },
  { label: "Collar", value: "Collar" },
];

export const DISCOUNT = [
  { label: "0%-20%", value: "0-20" },
  { label: "20%-40%", value: "20-40" },
  { label: "40%-60%", value: "40-60" },
  { label: "60%-80%", value: "60-80" },
];

export const CATEGORIES = [
  { label: "Women", value: "women" },
  { label: "Men", value: "men" },
  { label: "Kids", value: "kids" },
];

export const ALLOWED_MAX_FILE_SIZE = 300000;
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
];

export const ACCEPTED_FILE_TYPES = ["application/pdf"];

export const PRODUCT_SORT_OPTIONS: VariantType[] = [
  {
    label: "Popularity",
    value: "popularity",
  },
  {
    label: "Price: Low to High",
    value: "price-asc",
  },
  {
    label: "Price: High to Low",
    value: "price-desc",
  },
  {
    label: "Customer Ratings",
    value: "customer-ratings",
  },
  {
    label: "Best Seller",
    value: "best-seller",
  },
];

export const GENDER = [
  { label: "Male", value: "M" },
  { label: "Female", value: "F" },
];

export const BODY_FIT = [
  { label: "Top", value: "T" },
  { label: "Bottom", value: "B" },
  { label: "Full", value: "F" },
];

export const ACTION_TYPES = {
  EDIT: "Edit",
  DELETE: "Delete",
  VIEW: "View",
};

export const MASTER_DATA_TYPE = {
  COLOR: "colors",
  STYLE: "styles",
  MATERIALS: "materials",
  SIZES: "sizes",
  TAX_CHARGES: "taxCharges",
  SHIPPING_ADDRESS: "shippingAddress",
  BILLING_ADDRESS: "billingAddress",
} as const;

export const USER_STORE_DATA_KEY = "vb9n5ysag59vp";

export const PRODUCTS_PER_PAGE = 20;

export const DISPLAY_LIMIT = 2;

export const PRICE_RANGE_MAX = 5000;

export const PRODUCT_DETAILS_REVIEW_COUNT = 1;

export const ACCESS_TOKEN = "accessToken";
export const REFRESH_TOKEN = "refreshToken";

export const USER_ROUTES = [
  "Profile",
  "My Orders",
  "Carts",
  "Wishlist",
  "Addresses",
];

export const FOOTER_LINKS = [
  {
    label: "Support",
    value: "/support",
  },
  {
    label: "About Us",
    value: "about-us",
  },

  {
    label: "Legal & Privacy",
    value: "legal-privacy",
  },
  {
    label: "Shipping Policy",
    value: "shipping-policy",
  },

  {
    label: "Terms & Conditions",
    value: "terms-conditions",
  },
  {
    label: "Exchange & Refund Policy",
    value: "exchange-refund",
  },
];

export const FILTERS = [
  "Colors",
  "Materials",
  "Sizes",
  "Styles",
  "Discount",
  "Price Range",
];

export const issueOptions: string[] = [
  "Delayed Delivery",
  "Wrong Product",
  "Refund Issues",
  "Payment Failed",
  "Incorrect size,color or model",
  "Product lost",
  "Product Delay",
  "Product Sent to an incorrect address",
  "Order Cancelled by the courier without informing the customer",
];

export const ORDER_STATUS = {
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

export const MAX_ADDRESS_COUNT = 4;
