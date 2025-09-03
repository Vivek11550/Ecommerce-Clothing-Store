const mongoose = require("mongoose");
const { ORDER_STATUS } = require("../lib/constants");
const { Schema } = mongoose;
const { v4: uuidv4 } = require("uuid");

const addressSchema = new Schema({
  fullName: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
  address1: {
    type: String,
    required: true,
  },
  address2: {
    type: String,
  },
  city: {
    type: String,
    required: true,
  },
  state: {
    type: String,
    required: true,
  },
  zip: {
    type: String,
    required: true,
  },
  // country: { type: String, required: true, default: "India" },
  isPrimary: {
    type: Boolean,
    required: true,
    default: false,
  },
});

const orderItemSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
  picture: { type: String },
  title: { type: String, required: true },
  size: { type: String, required: true },
  sku: {
    type: String,
    unique: true,
    default: () => uuidv4(),
  },
  color: {
    value: { type: String, required: true },
    label: { type: String, required: true },
  },
  quantity: { type: Number, required: true },
  mrp: { type: Number, required: true },
  discountPercent: { type: Number, required: true },
  totalAmount: { type: Number, required: true }, //(sellingPrice) * quantity  (totalExcludingCoupon)
  taxRate: { type: Number, required: true },
  hsnNumber: { type: String },
});

const priceDataSchema = new Schema({
  mrp: { type: Number, required: true },
  discountOnMrp: { type: Number },
  discountOnCoupon: { type: Number },
  deliveryCharges: { type: Number, required: true },
  effectivePrice: { type: Number, required: true },
});

const pickupSchema = new Schema({
  pickup_location: {
    type: String,
  },
  pickup_scheduled_date: {
    type: String,
  },
  pickup_token_number: {
    type: String,
  },
  manifest_url: {
    type: String,
  },
  label_url: {
    type: String,
  },
  pickup_pincode: {
    type: Number,
  },
});

const trackingSchema = new Schema({
  status: { type: String },
  status_code: { type: String },
  timestamp: { type: Date, default: Date.now },
  location: { type: String },
});

const orderStatusEnums = [
  ORDER_STATUS.NEW,
  ORDER_STATUS.SHIPPED,
  ORDER_STATUS.DELIVERED,
  ORDER_STATUS.CANCELED,
  ORDER_STATUS.REFUNDED,
];

const orderSchema = new Schema({
  orderId: {
    type: String,
    require: true,
    unique: true,
  },
  shiprocketId: {
    type: Schema.Types.ObjectId,
    ref: "ShiprocketOrder",
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  paymentId: { type: String },
  tnxId: { type: String }, // bill Id
  orderDate: {
    type: String,
    required: true,
    default: new Date().toISOString(),
  },
  comment: {
    type: String,
  },
  orderItems: [orderItemSchema],
  appliedCoupon: {
    type: {
      promotionId: { type: Schema.Types.ObjectId, ref: "Promotion" },
      promoCode: { type: String },
    },
    required: false,
  },
  priceData: {
    type: priceDataSchema,
    required: true,
  },
  billingAddress: {
    type: addressSchema,
    required: true,
  },
  shippingAddress: {
    type: addressSchema,
    required: true,
  },
  estimateDeliveryDate: {
    type: String,
  },
  deliveryDate: {
    type: String,
  },
  currentStatus: {
    type: String,
    default: ORDER_STATUS.NEW,
  },
  orderStatuses: [
    {
      status: {
        type: String,
        required: true,
        default: ORDER_STATUS.NEW,
      },
      date: {
        type: Date,
        required: true,
        default: new Date(),
      },
    },
  ],
});

const adminPickupSchema = new Schema({
  pickup_location: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  phone: {
    type: Number,
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  address_2: {
    type: String,
  },
  city: {
    type: String,
    required: true,
  },
  state: {
    type: String,
    required: true,
  },
  country: {
    type: String,
    required: true,
  },
  pin_code: {
    type: Number,
    required: true,
  },
});

module.exports = {
  addressSchema,
  orderSchema,
  adminPickupSchema,
  pickupSchema,
  trackingSchema,
};
