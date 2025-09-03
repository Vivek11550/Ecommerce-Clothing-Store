import { z } from "zod";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../constants";
import {
  addressSchema,
  editProfileEmail,
  editProfilePassword,
  editProfileSchema,
  supportschema,
  updateProfilePassword,
} from "../schemas/user";
import { VariantType } from "./common-types";

export interface UserInSessionTypes {
  cart: any;
  isPassword: boolean;
  _id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  addresses: Address[];
  phone: string;
  wishlist: string[];
}

export type UserResponse = UserInSessionTypes & {
  [ACCESS_TOKEN]?: string;
  [REFRESH_TOKEN]?: string;
};

export interface LoggedOutProfileProps {
  loading?: boolean;
  setModalVisible: (visible: boolean) => void;
}

export interface AddToCartTypes {
  productId: string;
  size: string;
  color: VariantType;
  quantity?: number;
}

export interface UpdateUserProfileTypes {
  _id: string;
  first_name?: string;
  last_name?: string;
  email?: string;
}

export interface Address {
  _id: string;
  fullName: string;
  phone: string;
  isPrimary: boolean;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  zip: string;
}

export interface DeleteAddressType {
  userId: string;
  addressId: string;
}

export interface EditProfileProps {
  user: EditProfileFields;
  onClose: () => void;
}

export interface PasswordProps {
  onClose: () => void;
  user: string;
}

export interface EditProfileEmailProps {
  onClose: () => void;
}

export type EditProfileFields = z.infer<typeof editProfileSchema>;
export type EditProfileEmail = z.infer<typeof editProfileEmail>;
export type EditProfilePassword = z.infer<typeof editProfilePassword>;
export type UpdateProfilePassword = z.infer<typeof updateProfilePassword>;

export type AddressFormData = z.infer<typeof addressSchema>;

export interface CartItem {
  itemId: string;
  productId: string;
  title: string;
  slug: string;
  size: string;
  color: {
    label: string;
    value: string;
  };
  pictures: string;
  quantity: number;
  inventory: number;
  mrp: number;
  discountPercent: number;
  discountAmt: number;
  sellingPrice: number;
  totalAmount: number;
  isVariantAvl: boolean;
  isSelected: boolean;
  link: string;
}

export interface PriceData {
  mrp: number;
  discountOnMrp: number;
  discountOnCoupon: number;
  totalSaving: number;
  subTotal: number;
  deliveryCharges: number;
  effectivePrice: number;
}

export interface CartOrdersDataTypes {
  cartItems: CartItem[];
  priceData: PriceData;
  appliedCoupon: { _id: string; promoCode: string } | null;
  couponRemovalMsg?: string;
  estimateDeliveryDate?: string;
}

export interface CartItemStatus {
  itemId: string;
  quantity: number;
  isSelected: boolean;
}

export interface CartState {
  itemState: CartItemStatus[];
  promoCode: string;
  couponId?: string;
  shippingAddress: Address | null;
  billingAddress: Address | null;
  totalCartItems: number | null;
}

export interface cartOrdersStateTypes {
  cartOrders: CartItemStatus[];
  priceData: PriceData;
  appliedCoupon: { _id: string; promoCode: string } | null;
  couponRemovalMsg?: string;
}

export interface CreateOrderDataType extends cartOrdersStateTypes {
  shippingAddress: Address;
  billingAddress: Address;
  total: number;
}

export interface AddAddressDialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  type: "shipping" | "both" | "billing";
  onSave?: (address: Address) => void;
  checked?: boolean;
}

export interface BillingAddress {
  fullName: string;
  phone: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  zip: string;
}

export interface EmailVerificationData {
  identifier: string;
}

export interface EmailValidationData {
  identifier: string;
  otp: string;
}

export type UserOrderType = OrderBaseType;

export type SupportType = z.infer<typeof supportschema>;

export interface GetTopCourierPayload {
  // userId: string;
  items: CartItemStatus[];
  zip: string;
}

export interface Courier {
  courier_name: string;
  courier_company_id: number;
  rating?: number;
  delivery_performance?: number;
  estimated_delivery_days: string;
  freight_charge: number;
}

//below are the admin types which are reqired on the user end

export type OrderBaseType = {
  _id: string;
  orderId: string;
  userId: string;
  paymentId?: string;
  tnxId?: string; // Bill ID
  orderDate: string;
  channel_id?: string;
  pickup?: PickupType;
  comment?: string;
  shipment_id?: string;
  orderItems: OrderItemType[];
  appliedCoupon?: {
    promotionId?: string;
    promoCode?: string;
  };
  priceData: PriceDataType;
  billingAddress: Address;
  shippingAddress: Address;
  estimateDeliveryDate: string;
  deliveryDate?: string;
  currentStatus: string;
  orderStatuses: OrderStatusType[];
  status?: string;
  status_code?: string;
  shiprocketId: string;
};

export type PickupType = {
  pickup_location?: string;
  pickup_scheduled_date?: string;
  pickup_token_number?: string;
  manifest_url?: string;
  label_url?: string;
};

export type OrderItemType = {
  _id: string;
  productId: string;
  title: string;
  picture: string;
  size: string;
  color: {
    value: string;
    label: string;
  };
  quantity: number;
  mrp: number;
  discountPercent: number;
  totalAmount: number;
  taxRate: number;
  hsnNumber?: string;
  link?: string;
};

export type PriceDataType = {
  mrp: number;
  discountOnMrp?: number;
  discountOnCoupon?: number;
  deliveryCharges: number;
  effectivePrice: number;
};

export type OrderStatusType = {
  status: string;
  date: string;
};

export interface UserTableActionType {
  actionType: string;
  actionIcon?: React.ReactNode;
  action: (user: UserTableDataType) => void;
}

export interface UserTableDataType {
  _id: string;
  phone: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  is_verified: boolean;
  addresses: UserAddressesDataType[];
  actions: UserTableActionType[];
  active: boolean;
  role: string;
}

export interface UserAddressesDataType {
  _id: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  isPrimary: boolean;
}

export type UserType = Omit<UserTableDataType, "actions">;

export interface PickupObjType {
  pickup_location?: string;
  pickup_scheduled_date?: string;
  pickup_token_number?: string;
  manifest_url?: string;
  label_url?: string;
  pickup_pincode?: string;
}

export interface OrderType
  extends Omit<OrderBaseType, "userId" | "shiprocketId"> {
  userId: UserType;
  shiprocketId?: {
    _id: string;
    shiprocket_orderId?: string;
    shipment_id?: string;
    awb_code?: string;
    courier_company_id?: number;
    courier_name?: string;
    delivery_charges?: number;
    pickup?: PickupObjType;
    status?: string;
    trackingStatus?: string;
  };
}
