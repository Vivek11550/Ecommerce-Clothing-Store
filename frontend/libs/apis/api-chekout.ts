import { axiosInstance } from "@/config/instance";
import { APP_CHECKOUT_PATH } from "@/libs/apis/api-path";
import {
  PaymentFailedResponse,
  verifyPaymentTypes,
} from "@/libs/types/chekout-types";
import { Controller } from "@/libs/types/common-types";
import { CreateOrderDataType } from "@/libs/types/user-types";

export const createOrder = (
  data: CreateOrderDataType,
  controller?: Controller
) => {
  return axiosInstance.post(`${APP_CHECKOUT_PATH}`, data, {
    signal: controller?.signal,
  });
};

export const verifyPayment = (
  data: verifyPaymentTypes,
  controller?: Controller
) => {
  return axiosInstance.post(`${APP_CHECKOUT_PATH}/verify`, data, {
    signal: controller?.signal,
  });
};

export const paymentFail = (
  data: PaymentFailedResponse,
  controller?: Controller
) => {
  return axiosInstance.post(`${APP_CHECKOUT_PATH}/failure`, data, {
    signal: controller?.signal,
  });
};

export const removeTempOrder = (orderID: string, controller?: Controller) => {
  return axiosInstance.delete(`${APP_CHECKOUT_PATH}/failure/${orderID}`, {
    signal: controller?.signal,
  });
};
