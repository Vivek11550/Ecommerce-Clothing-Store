import { storageService } from "@/libs/services/storage-service";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import CryptoJS from "crypto-js";
import { USER_STORE_DATA_KEY } from "../libs/constants";
import { encryptData } from "../libs/helper";
import { UserInSessionTypes } from "../libs/types/user-types";

const ENCRYPTION_SECRET_KEY = process.env.EXPO_PUBLIC_ENCRYPTION_SECRET_KEY!;

export const decryptData = (encryptedData: string) => {
  try {
    const bytes = CryptoJS.AES.decrypt(
      encryptedData,
      ENCRYPTION_SECRET_KEY as string
    );
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  } catch (error) {
    console.log("decryptData error", error);
    AsyncStorage.removeItem(USER_STORE_DATA_KEY);
    return null;
  }
};

let sessionUser: UserInSessionTypes | null = null;

export const emptyState: UserInSessionTypes = {
  _id: "",
  first_name: "",
  last_name: "",
  email: "",
  role: "",
  addresses: [],
  phone: "",
  wishlist: [],
  isPassword: false,
  cart: undefined,
};

const initialState = sessionUser ? sessionUser : emptyState;

export const userSlice = createSlice({
  name: "user",
  initialState: initialState,
  reducers: {
    updateUser: (state, action: PayloadAction<UserInSessionTypes>) => {
      const updatedState = {
        ...state,
        ...action.payload,
      };
      storageService.setLoginUser(encryptData(updatedState));
      return updatedState;
    },
    removeUser: () => {
      storageService.clearAll();
      return emptyState;
    },
  },
});

export const { updateUser, removeUser } = userSlice.actions;
export default userSlice.reducer;
