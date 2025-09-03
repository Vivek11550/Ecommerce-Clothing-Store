import { AxiosError } from "axios";
import CryptoJS from "crypto-js";
import { ORDER_STATUS, PRICE_RANGE_MAX } from "../libs/constants";
import {
  ProductVariantsTypes,
  SliderCategoryType,
} from "../libs/types/public-types";
import {
  CategoryResponseType,
  Controller,
  HomeProductCardType,
  L1CategoryHttpResponseDataType,
  L1CategoryProductsHttpResponseDataType,
  L2CategoryHttpResponseDataType,
  L2CategoryProductsHttpResponseDataType,
  L3CategoryProductsHttpResponseDataType,
  MasterDataOptionsType,
  ProductCardType,
  ProductDataType,
  ReviewDataType,
  steperStatusType,
  TrendyProductDataType,
} from "./types/common-types";
import {
  OrderStatusType,
  UserInSessionTypes,
  UserResponse,
} from "./types/user-types";

export const phoneRegEx = /^[6-9]\d{9}$/;
export const emailRegEx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const zipRegEx = /^[1-9]{1}\d{2}\s?\d{3}$/;
export const PINCODE_REGEX = /^[1-9]{1}\d{2}\s?\d{3}$/;
export const slugRegEx = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Encrypt user data
export const encryptData = (data: UserInSessionTypes): string => {
  try {
    const encrypted = CryptoJS.AES.encrypt(
      JSON.stringify(data),
      process.env.EXPO_PUBLIC_ENCRYPTION_SECRET_KEY as string
    ).toString();
    return encrypted;
  } catch (error) {
    
    return "";
  }
};

// Decrypt user data
export const decryptData = (encryptedData: string): UserResponse | null => {
  try {
    const bytes = CryptoJS.AES.decrypt(
      encryptedData,
      process.env.EXPO_PUBLIC_ENCRYPTION_SECRET_KEY as string
    );
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    return JSON.parse(decrypted);
  } catch (error) {
    return null;
  }
};

export const buildQueryString = (searchParams: ProductFilterType) => {
  const params = new URLSearchParams();

  Object.entries(searchParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (Array.isArray(value)) {
        if (value.length > 0) {
          params.append(key, value.join(","));
        }
      } else {
        params.append(key, value.toString());
      }
    }
  });

  return params.toString() ? "?" + params.toString() : "";
};

export const constructProductLink = (data: ProductCardType): string => {
  let link = "/";
  link = link + data.l1_category + "/" + data.l2_category;
  if (data.l3_category) {
    link = link + "/" + data.l3_category;
  }
  link = link + "/" + data.slug + "/" + data.id;
  return link;
};

export const getTrendyProductCardData = (
  product: TrendyProductDataType
): HomeProductCardType => {
  return {
    id: product._id,
    title: product.title,
    sellingPrice: Math.round(product.variants[0].sellingPrice),
    discount: product.variants[0].discount,
    mrp: Math.round(product.variants[0].mrp),
    l1_category: product.l1_category?.slug,
    l2_category: product.l2_category?.slug,
    l3_category: product.l3_category?.slug || "",
    pictures: product.pictures.map((item: string) => {
      return process.env.EXPO_PUBLIC_APP_BACKEND_PUBLIC_PATH + "/" + item;
    }),
    slug: product.slug,
    avgRating: product.avgRating,
    totalReviews: product.totalReviews,
    l2_category_label: product.l2_category?.label || "",
    l3_category_label: product.l3_category?.label || "",
  };
};

export const getVariantWithMinMrp = (
  variants: ProductVariantsTypes[]
): ProductVariantsTypes => {
  return variants.reduce((min, variant) =>
    variant.mrp < min.mrp ? variant : min
  );
};

export const getProductCardData = (
  product: ProductDataType,
  sort?: string
): ProductCardType => {
  let variantToDisplay = product.variants[0];
  if (sort === "price-asc" && product.variants.length) {
    variantToDisplay = getVariantWithMinMrp(product.variants);
  } else if (sort === "price-desc" && product.variants.length) {
    variantToDisplay = getVariantWithMinMrp(product.variants);
  }

  return {
    id: product._id,
    title: product.title,
    sellingPrice: Math.round(variantToDisplay.sellingPrice),
    discount: variantToDisplay.discount,
    mrp: Math.round(variantToDisplay.mrp),
    l1_category: product.l1_category.slug,
    l2_category: product.l2_category.slug,
    l3_category: product.l3_category?.slug || "",
    pictures: product.pictures.map((item: string) => {
      return process.env.EXPO_PUBLIC_APP_BACKEND_PUBLIC_PATH + "/" + item;
    }),
    slug: product.slug,
    avgRating: product?.avgRating || 0,
  };
};

interface errorType {
  error: boolean;
  message: string;
}

export const getErrorMessage = (e: AxiosError): string => {
  if (e.response?.data) {
    const errorResponse = e.response.data as errorType;
    return errorResponse.message;
  }
  return "Something went wrong!";
};

export const percentageOff = (mrp: number, percentageValue: number): number => {
  return mrp * (1 - percentageValue / 100);
};

import { UnknownOutputParams } from "expo-router";
import Toast from "react-native-toast-message";
import {
  getL2Categories,
  getL3Categories,
  getProductDetails,
  getProductsInL2,
  getProductsInL3,
} from "./apis/api-public";
import { ProductFilterType, SearchParamsOptions } from "./types/filter-types";

export const showErrorToast = (message: string): void => {
  Toast.show({
    type: "error",
    text1: "Error",
    text2: message,
    position: "top",
    visibilityTime: 2000,
    autoHide: true,
    topOffset: 50,
  });
};

export const showSuccessToast = (message: string): void => {
  Toast.show({
    type: "success",
    text1: "Success",
    text2: message,
    position: "top",
    visibilityTime: 2000,
    autoHide: true,
    topOffset: 50,
  });
};

export const avgRating = (reviews: ReviewDataType[]): number => {
  if (reviews.length === 0) return 0;
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return Math.round(total / reviews.length);
};

export const formatCatSliderData = (
  categories: CategoryResponseType[]
): SliderCategoryType[] => {
  return (categories || []).map((item) => ({
    _id: item._id,
    label: item.label,
    slug: item.slug,
    picture: item.picture || "",
  }));
};

export const defaultPagination = {
  page: 1,
  total: 0,
  hasMore: true,
};

export async function fetchL2Categories(
  slug: string
): Promise<L1CategoryHttpResponseDataType<CategoryResponseType>> {
  const response = await getL2Categories(slug);
  if (!response.ok)
    throw new Error(
      `Failed to fetch L2 categories: ${response.status} ${response.statusText}`
    );
  const categoriesData = await response.json();
  return categoriesData;
}

export async function fetchL1Products(
  slug: string,
  searchParamsData?: SearchParamsOptions
): Promise<L1CategoryProductsHttpResponseDataType<CategoryResponseType>> {
  const queryString = buildQueryString(searchParamsData || {});
  // console.log("queryString ", queryString);
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_PATH}/getProductsInL1/${slug}${queryString}`
  );
  if (!response.ok)
    throw new Error(
      `Failed to fetch L1 products: ${response.status} ${response.statusText}`
    );
  const productsData = await response.json();
  return productsData;
}

export async function fetchL3CategoriesData(
  l2_category_slug: string,
  l1_category_slug: string
): Promise<L2CategoryHttpResponseDataType<CategoryResponseType>> {
  const response = await getL3Categories(l2_category_slug, l1_category_slug);
  if (!response.ok) {
    throw new Error(
      `Failed to fetch L3 categories: ${response.status} ${response.statusText}`
    );
  }
  return await response.json();
}

export async function fetchL2Products(
  l2Category: string,
  l1Category: string,
  searchParamsData?: SearchParamsOptions
): Promise<L2CategoryProductsHttpResponseDataType<CategoryResponseType>> {
  const response = await getProductsInL2(l2Category, l1Category, {
    ...searchParamsData,
  });
  const categoriesData = await response.json();
  return categoriesData;
}

export async function fetchL3Products(
  l3_category: string,
  l2_category: string,
  l1_category: string,
  searchParamsData?: SearchParamsOptions
): Promise<L3CategoryProductsHttpResponseDataType<CategoryResponseType>> {
  const response = await getProductsInL3(
    l3_category,
    l2_category,
    l1_category,
    searchParamsData ? searchParamsData : undefined
  );
  const categoriesData = await response.json();
  return categoriesData;
}

export const getFilterOptions = (
  params: UnknownOutputParams
): ProductFilterType => {
  const result: Partial<ProductFilterType> = {};

  const getArray = (val: unknown): string[] | undefined => {
    if (!val) return undefined;
    if (Array.isArray(val)) return val;
    if (typeof val === "string") return val.split(",").filter(Boolean);
    return undefined;
  };

  const colors = getArray(params.colors);
  if (colors?.length) result.colors = colors;

  const sizes = getArray(params.sizes);
  if (sizes?.length) result.sizes = sizes;

  const materials = getArray(params.materials);
  if (materials?.length) result.materials = materials;

  const styles = getArray(params.styles);
  if (styles?.length) result.styles = styles;

  const discount = getArray(params.discount);
  if (params.discount && typeof params.discount === "string") {
    result.discount = params.discount;
  }

  if (params.sort && typeof params.sort === "string") {
    result.sort = params.sort;
  }

  const priceRange: [number, number] | undefined = (() => {
    const val = params.priceRange;
    const parsed =
      typeof val === "string"
        ? val.split(",").map(Number)
        : Array.isArray(val)
          ? val.flatMap((v) => v.split(",")).map(Number)
          : [];

    return parsed.length === 2 ? [parsed[0], parsed[1]] : undefined;
  })();

  if (priceRange) {
    result.price_range = priceRange;
  }

  return result as ProductFilterType;
};

export const defaultMasterDataExp: MasterDataOptionsType = {
  colors: [
    { label: "Red", value: "#e83131" },
    { label: "Black", value: "#000000" },
    { label: "Light green", value: "#c4e896" },
    { label: "Yellow", value: "#e9d167" },
    { label: "Beige", value: "#fce3ac" },
    { label: "White", value: "#fdfdfd" },
    { label: "Dark blue", value: "#0b0259" },
  ],
  materials: [
    { label: "Silk", value: "silk" },
    { label: "Cotton", value: "cotton" },
    { label: "Terracota", value: "terracota" },
    { label: "Polyester", value: "polyester" },
  ],
  styles: [
    { label: "Ethnic", value: "ethnic" },
    { label: "Formals", value: "formals" },
    { label: "Baggy", value: "baggy" },
    { label: "Casuals", value: "casuals" },
  ],
  sizes: [
    { label: "40", value: "40" },
    { label: "42", value: "42" },
    { label: "30", value: "30" },
    { label: "32", value: "32" },
    { label: "36", value: "36" },
    { label: "38", value: "38" },
    { label: "M", value: "m" },
    { label: "S", value: "s" },
    { label: "XS", value: "xs" },
    { label: "XL", value: "xl" },
    { label: "XXL", value: "xxl" },
    { label: "ONESIZE", value: "onesize" },
  ],
  highestMrp: PRICE_RANGE_MAX,
};

export const defaultMasterData: MasterDataOptionsType = {
  colors: [],
  materials: [],
  styles: [],
  sizes: [],
  highestMrp: PRICE_RANGE_MAX,
};

export function slugToLabel(slug: string): string {
  return slug
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export async function fetchReviewsDetails(
  product_id: string,
  controller?: Controller
): Promise<{
  data: {
    product: ProductDataType;
    reviews: ReviewDataType[];
  };
}> {
  const response = await getProductDetails(product_id, controller);
  const productData = await response.json();
  return {
    data: productData.data,
  };
}

export function constructPicture(path: string): string {
  return process.env.EXPO_PUBLIC_APP_BACKEND_PUBLIC_PATH + "/" + path;
}

export const getFormattedPicURL = (endpoint: string) => {
  if (!endpoint) return "";
  return `${process.env.NEXT_PUBLIC_BACKEND}/${endpoint}`;
};

export const WEEK_DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const monthNames = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
type InputDate = string | Date;
interface Address {
  address1: string;
  address2?: string;
  city: string;
  state: string;
  zip: string;
}

function getAMPMTime(date: Date): string {
  let hours: number = date.getHours();
  const minutes: number = date.getMinutes();
  const ampm: string = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  const minuteString = minutes < 10 ? "0" + minutes : minutes;
  const strTime: string = hours + ":" + minuteString + " " + ampm;
  return strTime;
}

export const getFormattedDateAndTime = (inputDate: InputDate): string => {
  if (!inputDate) return "";
  const date = new Date(inputDate);
  const day = date.getDay();
  const curr_date = date.getDate();
  const formattedDay = ("0" + curr_date).slice(-2);
  const month = date.getMonth();
  const year = date.getFullYear();
  const time = getAMPMTime(date);
  return `${WEEK_DAYS[day]}, ${monthNames[month]} ${formattedDay} ${year} at ${time}`;
};
export const getFormattedDate = (inputDate: InputDate): string => {
  if (!inputDate) return "";
  const date = new Date(inputDate);
  const day: number = date.getDate();
  const formattedDay: string = ("0" + day).slice(-2);
  const month: number = date.getMonth();
  const year: number = date.getFullYear();

  return `${monthNames[month]}, ${formattedDay} ${year}`;
};

export function isCancelledOrRefunded(statuses: OrderStatusType[]): boolean {
  const obj = statuses.find(
    (item) =>
      item.status === ORDER_STATUS.CANCELED ||
      item.status === ORDER_STATUS.REFUNDED
  );

  return obj ? true : false;
}

export const capitalize = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export function getSteperStatus(
  statuses: OrderStatusType[],
  status: string
): steperStatusType {
  const obj = statuses.find((item) => item.status === status);
  return obj ? "completed" : "incomplete";
}

export const formatAddress = (address: Address | undefined): string => {
  if (!address) {
    return "-";
  }
  const { address1, address2, city, state, zip } = address;
  const country = "India";

  return `${address1}${
    address2 ? ", " + address2 : ""
  }, ${city}, ${state} - ${zip}, ${country}`;
};
