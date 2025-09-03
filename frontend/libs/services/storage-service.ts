import * as SecureStore from "expo-secure-store";
import { ACCESS_TOKEN, REFRESH_TOKEN, USER_STORE_DATA_KEY } from "../constants";
import { UserInSessionTypes } from "../types/user-types";
const USER_DATA_KEY = USER_STORE_DATA_KEY;

export const storageService = {
  setAccessToken: async (token: string) => {
    await SecureStore.setItemAsync(ACCESS_TOKEN, token);
  },

  getAccessToken: async () => {
    console.log("ACCESS_TOKEN ", ACCESS_TOKEN);
    return await SecureStore.getItemAsync(ACCESS_TOKEN);
  },

  removeAccessToken: async () => {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN);
  },

  setRefreshToken: async (token: string) => {
    await SecureStore.setItemAsync(REFRESH_TOKEN, token);
  },
  getRefreshToken: async () => {
    return await SecureStore.getItemAsync(REFRESH_TOKEN);
  },
  removeRefreshToken: async () => {
    await SecureStore.deleteItemAsync(REFRESH_TOKEN);
  },

  setLoginUser: async (user: any) => {
    await SecureStore.setItemAsync(USER_DATA_KEY, JSON.stringify(user));
  },
  getLoginUser: async () => {
    const user = await SecureStore.getItemAsync(USER_DATA_KEY);
    return user ? JSON.parse(user) : null;
  },
  removeLoginUser: async () => {
    await SecureStore.deleteItemAsync(USER_DATA_KEY);
  },

  setAuthTokens: async (
    accessToken: string,
    refreshToken: string,
    user?: any
  ) => {
    await SecureStore.setItemAsync(ACCESS_TOKEN, accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN, refreshToken);

    if (user) {
      await SecureStore.setItemAsync(USER_DATA_KEY, JSON.stringify(user));
    }
  },

  getAuthTokens: async (): Promise<{
    accessToken: string | null;
    refreshToken: string | null;
    user: UserInSessionTypes | null;
  }> => {
    const [accessToken, refreshToken, userRaw] = await Promise.all([
      SecureStore.getItemAsync(ACCESS_TOKEN),
      SecureStore.getItemAsync(REFRESH_TOKEN),
      SecureStore.getItemAsync(USER_DATA_KEY),
    ]);

    let user = null;
    try {
      user = userRaw ? JSON.parse(userRaw) : null;
    } catch (err) {
      console.warn("Failed to parse user data from SecureStore");
    }

    return {
      accessToken,
      refreshToken,
      user,
    };
  },

  clearAll: async () => {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN);
    await SecureStore.deleteItemAsync(USER_DATA_KEY);
  },
};
