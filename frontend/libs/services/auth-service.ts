import axiosInstance from "@/config/instance";
import { AxiosError } from "axios";
import { APP_AUTH_PATH, APP_PUBLIC_API_PATH } from "../apis/api-path";
import { decryptData } from "../helper";
import { AuthOtpFields, SignInUserApiType } from "../types/auth-types";
import { Controller } from "../types/common-types";
import { storageService } from "./storage-service";

export const authService = {
  validateOtp: (data: AuthOtpFields) => {
    return axiosInstance
      .post(`${APP_AUTH_PATH}/validateOtp`, { ...data, otp: data.otp.join("") })
      .then(async (res) => {
        const encryptedUserData = res.data?.data;
        const userData = decryptData(encryptedUserData);
        if (userData) {
          const { accessToken, refreshToken, ...user } = userData;
          if (accessToken && refreshToken) {
            storageService.setAuthTokens(accessToken, refreshToken, user);
          }
          return user;
        }
      })
      .catch((e) => {
        return (
          e?.response?.data || {
            error: true,
            message: "Something went wrong!",
          }
        );
      });
  },

  signin: async (userData: SignInUserApiType, controller?: Controller) => {
    return axiosInstance
      .post(`${APP_AUTH_PATH}/signin`, userData, {
        signal: controller?.signal,
      })
      .then(async (res) => {
        console.log("res block", res.data);
        const encryptedUserData = res.data?.data;
        const userData = decryptData(encryptedUserData);
        if (userData) {
          const { accessToken, refreshToken, ...user } = userData;
          if (accessToken && refreshToken) {
            storageService.setAuthTokens(accessToken, refreshToken, user);
          }
          return user;
        }
      })
      .catch((e) => {
        console.log("catch block", e.response.data);

        return (
          e?.response?.data || {
            error: true,
            message: "Something went wrong!",
          }
        );
      });
  },

  refreshToken: async () => {
    const refreshToken = await storageService.getRefreshToken();
    if (!refreshToken) throw new Error("No refresh token available");

    return await axiosInstance
      .post(`${APP_PUBLIC_API_PATH}/refreshToken`, {
        refreshToken,
      })
      .then(async (res) => {
        const { accessToken, refreshToken, user } = res.data?.data;
        await storageService.setAuthTokens(accessToken, refreshToken, user);
        return res.data;
      })
      .catch((e) => {
        return (
          e?.response?.data || {
            error: true,
            message: e.message,
          }
        );
      });
  },

  logout: async (controller?: Controller) => {
    try {
      const response = await axiosInstance.post(`${APP_AUTH_PATH}/logout`, {
        signal: controller?.signal,
      });
      await storageService.clearAll();

      return response.data;
    } catch (error) {
      return (
        (error as AxiosError).response?.data || { message: "Logout failed" }
      );
    }
  },
};
