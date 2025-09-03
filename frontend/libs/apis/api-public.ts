import axiosInstance from "@/config/instance";
import { AxiosError } from "axios";
import { buildQueryString } from "../helper";
import { Controller } from "../types/common-types";
import { ContactUsDataType, EmailType } from "../types/public-types";
import { APP_PUBLIC_API_PATH } from "./api-path";
import { ProductFilterType } from "../types/filter-types";

export const getUser = async (controller?: Controller) => {
  try {
    const response = await axiosInstance.get(`${APP_PUBLIC_API_PATH}/getUser`, {
      signal: controller?.signal,
    });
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

export const getCategories = async () => {
  return fetch(`${APP_PUBLIC_API_PATH}/categories`);
};

export const getL1Categories = async (controller: Controller) => {
  return fetch(`${APP_PUBLIC_API_PATH}/l1Categories`, {
    signal: controller?.signal,
  });
};

export const getL2Categories = async (slug: string) => {
  return fetch(`${APP_PUBLIC_API_PATH}/l2Categories/${slug}`);
};

export const getL3Categories = async (
  l2_category: string,
  l1_category: string
) => {
  return fetch(
    `${APP_PUBLIC_API_PATH}/l3Categories/${l2_category}/${l1_category}`
  );
};

export const getProductsInL3 = async (
  l3_category: string,
  l2_category: string,
  l1_category: string,
  searchParams?: ProductFilterType
) => {
  const queryString = searchParams ? buildQueryString(searchParams) : "";
  const url = queryString
    ? `${APP_PUBLIC_API_PATH}/getProductsInL3/${l3_category}/${l2_category}/${l1_category}${queryString}`
    : `${APP_PUBLIC_API_PATH}/getProductsInL3/${l3_category}/${l2_category}/${l1_category}`;

  return fetch(url, { cache: "no-store" });
};

export const getProductDetails = async (
  product_id: string,
  controller?: Controller
) => {
  return fetch(`${APP_PUBLIC_API_PATH}/getProductById/${product_id}`, {
    signal: controller?.signal,
    cache: "no-store",
  });
};

export const getProductsInL1 = async (
  l1_category: string,
  searchParams?: ProductFilterType
) => {
  const queryString = searchParams ? buildQueryString(searchParams) : "";
  const url = queryString
    ? `${APP_PUBLIC_API_PATH}/getProductsInL1/${l1_category}${queryString}`
    : `${APP_PUBLIC_API_PATH}/getProductsInL1/${l1_category}`;

  return fetch(url, { cache: "no-store" });
};

export const getProductsInL2 = async (
  l2_category: string,
  l1_category: string,
  searchParams?: ProductFilterType
) => {
  const queryString = searchParams ? buildQueryString(searchParams) : "";
  const url = queryString
    ? `${APP_PUBLIC_API_PATH}/getProductsInL2/${l2_category}/${l1_category}${queryString}`
    : `${APP_PUBLIC_API_PATH}/getProductsInL2/${l2_category}/${l1_category}`;

  return fetch(url, { cache: "no-store" });
};

export const getPublicHomeData = async (controller?: Controller) => {
  
  return fetch(`${APP_PUBLIC_API_PATH}/home`, {
    cache: "no-store",
    signal: controller?.signal,
  });
};

export const getGalleryImages = async (controller: Controller) => {
  const response = await axiosInstance.get(`${APP_PUBLIC_API_PATH}/gallery`, {
    signal: controller?.signal,
  });
  return response.data;
};

export const getTrendyProducts = async () => {
  return fetch(`${APP_PUBLIC_API_PATH}/getTrendyProducts`, {
    cache: "no-store",
  });
};

export const getAccessories = async () => {
  return fetch(`${APP_PUBLIC_API_PATH}/getAccessories`, {
    cache: "no-store",
  });
};

export const getNavbar = async (controller: Controller) => {
  const response = await axiosInstance.get(`${APP_PUBLIC_API_PATH}/getNavbar`, {
    signal: controller?.signal,
  });
  return response.data;
};

export const getGlobalSearchOpt = async (controller: Controller) => {
  const response = await axiosInstance.get(
    `${APP_PUBLIC_API_PATH}/getGlobalSearchOpt`,
    {
      signal: controller?.signal,
    }
  );
  return response.data;
};

export const getReviewByProductId = async (productId: string) => {
  const response = await axiosInstance.get(`${APP_PUBLIC_API_PATH}/reviews`, {
    params: { productId },
  });
  return response.data;
};

export const getMasterData = async (controller?: Controller) => {
  const response = await axiosInstance.get(
    `${APP_PUBLIC_API_PATH}/master-data`,
    {
      signal: controller?.signal,
    }
  );
  return response.data;
};

export const subscribeEmail = (data: EmailType, controller?: Controller) => {
  return axiosInstance.post(`${APP_PUBLIC_API_PATH}/subscriptions`, data, {
    signal: controller?.signal,
  });
};
export const addContactUs = async (
  data: ContactUsDataType,
  controller?: Controller
) => {
  const formData = new FormData();

  formData.append("email", data.email);
  formData.append("full_name", data.full_name);
  formData.append("phone", data.phone);
  formData.append("message", data.message);

  if (data.pictures?.length) {
    data.pictures.forEach((pic, index) => {
      formData.append("pictures", {
        uri: pic.uri,
        type: pic.type,
        name: `image-${Date.now()}-${index}.jpg`,
      } as any);
    });
  }

  if (data.file) {
    formData.append("files", {
      uri: data.file.uri,
      type: data.file.type,
      name: `file-${Date.now()}.pdf`,
    } as any);
  }

  const response = await axiosInstance.post(
    `${APP_PUBLIC_API_PATH}/contact-us`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      signal: controller?.signal,
    }
  );

  return response.data;
};

export const getHomeClientData = async (controller?: Controller) => {
  const response = await axiosInstance.get(
    `${APP_PUBLIC_API_PATH}/client-home`,
    {
      signal: controller?.signal,
    }
  );
  return response.data;
};
