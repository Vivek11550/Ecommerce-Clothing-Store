import { APP_PUBLIC_API_PATH } from "@/libs/apis/api-path";
import { storageService } from "@/libs/services/storage-service";
import { removeUser } from "@/redux/userSlice";
import axios from "axios";
import store from "../redux/store";

export const axiosInstance = axios.create({
  withCredentials: true,
});

let isRefreshing = false;
let refreshSubscribers: (() => void)[] = [];

const onRefreshed = () => {
  refreshSubscribers.forEach((callback) => callback());
  refreshSubscribers = [];
};

axiosInstance.interceptors.request.use(
  async (config) => {
    const { accessToken, refreshToken } = await storageService.getAuthTokens();

    const headers = config.headers as Record<string, string>;
    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }
    if (refreshToken) {
      headers["x-refresh-token"] = refreshToken;
    }
    headers["x-client"] = "mobile";
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;

    if (
      error?.response?.status === 403 &&
      error?.response?.data?.message === "AccessTokenExpiredError" &&
      !originalRequest._retry
    ) {
      if (!isRefreshing) {
        isRefreshing = true;
        await refreshTokens();
        onRefreshed();
        isRefreshing = false;
      }

      originalRequest._retry = true;
      return new Promise((resolve) => {
        refreshSubscribers.push(() => {
          resolve(axiosInstance(originalRequest));
        });
      });
    }

    if (
      error?.response?.status === 403 &&
      error?.response?.data?.message === "RefreshTokenExpiredError"
    ) {
      store.dispatch(removeUser());
      // store.dispatch(clearCartSlice());
      console.log("Session expired. Redirect to login screen.");
    }

    return Promise.reject(error);
  }
);

export const refreshTokens = async () => {
  return axiosInstance.get(`${APP_PUBLIC_API_PATH}/refreshToken`);
};

export default axiosInstance;
