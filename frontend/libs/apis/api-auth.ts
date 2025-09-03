import axiosInstance from "@/config/instance";
import { AxiosError } from "axios";
import {
  ForgetPassApiType,
  GetAuthOtpApiType,
  ResetPasswordApiType,
} from "../types/auth-types";
import { Controller } from "../types/common-types";
import { APP_AUTH_PATH } from "./api-path";

export const getAuthOtp = async (
  data: GetAuthOtpApiType,
  controller?: Controller
) => {
  try {
    const response = await axiosInstance.post(
      `${APP_AUTH_PATH}/getAuthOtp`,
      data,
      {
        signal: controller?.signal,
      }
    );
    return response.data;
  } catch (e) {
    console.log("---- ", e);
    return (
      (e as AxiosError)?.response?.data || {
        error: true,
        message: (e as AxiosError)?.message,
      }
    );
  }
};

export const forgotPassword = async (
  data: ForgetPassApiType,
  controller?: Controller
) => {
  try {
    const response = await axiosInstance.post(
      `${APP_AUTH_PATH}/forgotPassword`,
      data,
      {
        signal: controller?.signal,
      }
    );
    return response.data;
  } catch (e) {
    return (
      (e as AxiosError)?.response?.data || {
        error: true,
        message: "Something went wrong!",
      }
    );
  }
};

export const resetPassword = async (
  data: ResetPasswordApiType,
  controller?: Controller
) => {
  try {
    const response = await axiosInstance.post(
      `${APP_AUTH_PATH}/resetPassword`,
      data,
      {
        signal: controller?.signal,
      }
    );
    return response.data;
  } catch (e) {
    return (
      (e as AxiosError)?.response?.data || {
        error: true,
        message: "Something went wrong!",
      }
    );
  }
};

// export const logout = async (controller?: Controller) => {
//   try {
//     const response = await axiosInstance.post(`${APP_AUTH_PATH}/logout`, {
//       signal: controller?.signal,
//     });
//     return response.data;
//   } catch (e) {
//     return (
//       (e as AxiosError)?.response?.data || {
//         error: true,
//         message: "Logout failed",
//       }
//     );
//   }
// };
