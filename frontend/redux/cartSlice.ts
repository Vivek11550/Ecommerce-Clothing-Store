import AsyncStorage from "@react-native-async-storage/async-storage";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Address, CartItemStatus, CartState } from "../libs/types/user-types";

const CART_KEY = "cart";

const emptyState: CartState = {
  itemState: [],
  promoCode: "",
  couponId: "",
  shippingAddress: null,
  billingAddress: null,
  totalCartItems: null,
};

const initialState: CartState = emptyState;
const persistCart = async (cart: CartState) => {
  try {
    await AsyncStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error("Failed to persist cart:", error);
  }
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    setCartData: (state, action: PayloadAction<CartState>) => {
      persistCart(action.payload);
      return action.payload;
    },
    addToCartSlice: (state, action: PayloadAction<CartItemStatus>) => {
      const updatedState: CartState = {
        ...state,
        itemState: [...state.itemState, action.payload],
      };
      persistCart(updatedState);
      return updatedState;
    },
    removeFromCartSlice: (state, action: PayloadAction<string>) => {
      const updatedState: CartState = {
        ...state,
        itemState: state.itemState.filter(
          (item) => item.itemId !== action.payload
        ),
      };
      persistCart(updatedState);
      return updatedState;
    },
    updateCartItem: (state, action: PayloadAction<CartItemStatus>) => {
      const updatedState: CartState = {
        ...state,
        itemState: state.itemState.map((item) =>
          item.itemId === action.payload.itemId ? action.payload : item
        ),
      };
      persistCart(updatedState);
      return updatedState;
    },
    clearCartSlice: () => {
      AsyncStorage.removeItem(CART_KEY);
      return emptyState;
    },
    setShippingAddress: (state, action: PayloadAction<Address | null>) => {
      const updatedState = { ...state, shippingAddress: action.payload };
      persistCart(updatedState);
      return updatedState;
    },
    setBillingAddress: (state, action: PayloadAction<Address | null>) => {
      const updatedState = { ...state, billingAddress: action.payload };
      persistCart(updatedState);
      return updatedState;
    },
    updateCartSlice: (state, action: PayloadAction<Partial<CartState>>) => {
      const updatedState: CartState = {
        ...state,
        ...action.payload,
      };
      persistCart(updatedState);
      return updatedState;
    },
    updateCartSelectionStatus: (state, action: PayloadAction<string[]>) => {
      state.itemState = state.itemState.map((item) => ({
        ...item,
        isSelected: action.payload.includes(item.itemId),
      }));
      persistCart(state);
    },
    incrementTotalCartItems: (state, action: PayloadAction<number | null>) => {
      const currentTotal = state.totalCartItems ?? 0;
      state.totalCartItems = currentTotal + (action.payload ?? 1);
      persistCart(state);
    },
  },
});

export const {
  addToCartSlice,
  removeFromCartSlice,
  updateCartItem,
  updateCartSlice,
  clearCartSlice,
  setShippingAddress,
  setBillingAddress,
  incrementTotalCartItems,
  setCartData,
  updateCartSelectionStatus,
} = cartSlice.actions;

export default cartSlice.reducer;
