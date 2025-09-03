import { z } from "zod";
import {
  contactUsSchema,
  productVariantSchema,
  SubscriptionSchema,
} from "../schemas/common";
import { HomeProductCardType } from "./common-types";

export interface CategorySliderTypes {
  id: string;
  label: string;
  link: string;
  picture: string;
}

export type ProductVariantsTypes = z.infer<typeof productVariantSchema>;
export interface SearchOptionType {
  label: string;
  url: string;
}

export type TrendyProdRouteType = {
  key: "newArrivals" | "bestSellers" | "topRated";
  title: string;
};

export type TrendyProdTabDataType = {
  newArrivals: HomeProductCardType[];
  bestSellers: HomeProductCardType[];
  topRated: HomeProductCardType[];
};

export type TabRouteType = {
  key: string;
  title: string;
};

export interface CustomCategoryHeaderProps {
  categoryLabel: string;
  totalItems: number;
}

export interface SliderCategoryType {
  _id: string;
  label: string;
  slug: string;
  picture: string;
}

export interface PaginationType {
  page: number;
  total: number;
  hasMore: boolean;
}

export type ContactUsDataType = z.infer<typeof contactUsSchema>;
export type EmailType = z.infer<typeof SubscriptionSchema>;
