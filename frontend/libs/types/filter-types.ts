export interface SearchParamsOptions {
  colors?: string[];
  sizes?: string[];
  materials?: string[];
  styles?: string[];
  discount?: string;
  price_range?: [number, number];
  sort?: string;
  page?: string;
  perPage?: string;
}

export interface ProductFilterType {
  colors?: string[];
  sizes?: string[];
  materials?: string[];
  styles?: string[];
  discount?: string;
  price_range?: [number, number];
  sort?: string;
}

export interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: ProductFilterType) => void;
  filters: ProductFilterType;
}

export type SortOption =
  | "Popularity"
  | "Price - Low to High"
  | "Price - High to Low"
  | "Newest First"
  | "Customer Rating"
  | "Discount";

export interface SortModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (sortOption: string | null) => void;
  appliedSort: string | null;
}
