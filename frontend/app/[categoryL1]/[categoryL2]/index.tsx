import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import CustomCategoryHeader from "@/components/cutsom-headers/categories-header";
import L3categoriesSlider from "@/components/home/category-l3-slider";
import GlobalSearch from "@/components/tabs/home/global-search";
import Retry from "@/components/ui/Retry";
import {
  constructProductLink,
  defaultPagination,
  fetchL2Products,
  fetchL3CategoriesData,
  formatCatSliderData,
  getErrorMessage,
  getProductCardData,
  showErrorToast,
} from "@/libs/helper";
import { PaginationType, SliderCategoryType } from "@/libs/types/public-types";
import { RootState } from "@/redux/store";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { AxiosError } from "axios";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import FilterModal from "../../../components/models/FilterModal";
import SortModal from "../../../components/models/SortModal";
import ProductCard from "../../../components/ui/product-card/product-list-item";
import ProductListLoading from "../../../components/ui/product-card/ProductListLoading";
import { PRODUCTS_PER_PAGE } from "../../../libs/constants";
import type {
  CategoryResponseType,
  ProductCardType,
  ProductDataType,
} from "../../../libs/types/common-types";
import { ProductFilterType } from "../../../libs/types/filter-types";

export default function L2CategoryPage() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const dispatch = useDispatch();
  const categoryL1Slug = Array.isArray(params.categoryL1)
    ? params.categoryL1[0]
    : params.categoryL1;
  const categoryL2Slug = Array.isArray(params.categoryL2)
    ? params.categoryL2[0]
    : params.categoryL2;
  const refreshRef = useRef<boolean>(false);
  const fetchDataRef = useRef<boolean>(true);

  const [filters, setFilters] = useState<ProductFilterType>({});
  const [pagination, setPagination] =
    useState<PaginationType>(defaultPagination);
  const loader = useSelector(
    (state: RootState) => (state.ui as unknown as { loader: boolean }).loader
  );
  const [isFilterVisible, setIsFilterVisible] = useState<boolean>(false);
  const [isSortVisible, setIsSortVisible] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [products, setProducts] = useState<ProductCardType[]>([]);
  const [data, setData] = useState<{
    l1CategoryData: CategoryResponseType;
    l2CategoryData: CategoryResponseType;
  } | null>(null);
  const [l3Categories, setL3Categories] = useState<SliderCategoryType[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const getL3Categories = async () => {
      try {
        dispatch(showLoader());
        const catResponse = await fetchL3CategoriesData(
          categoryL2Slug,
          categoryL1Slug
        );
        if (!catResponse.data?.l1?._id || !catResponse.data?.l2?._id) {
          router.push("/404");
          return;
        }
        setData({
          l1CategoryData: catResponse.data?.l1,
          l2CategoryData: catResponse.data?.l2,
        });
        const formedL3Cat: SliderCategoryType[] = formatCatSliderData(
          catResponse.data.l3
        );
        setL3Categories(formedL3Cat);
      } catch (e: unknown) {
        showErrorToast(getErrorMessage(e as AxiosError));
      } finally {
        dispatch(hideLoader());
      }
    };

    if (categoryL1Slug && categoryL2Slug) {
      getL3Categories();
    }

    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [dispatch, categoryL1Slug, categoryL2Slug]);

  useEffect(() => {
    const controller = new AbortController();
    const getL2Products = async () => {
      try {
        dispatch(showLoader());
        const productsRes = await fetchL2Products(
          categoryL2Slug,
          categoryL1Slug,
          {
            ...filters,
            page: (pagination.page || 1).toString(),
          }
        );
        const updatedProducts: ProductCardType[] = productsRes.data.products
          ?.length
          ? productsRes.data.products?.map((item: ProductDataType) =>
              getProductCardData(item)
            )
          : [];
        setProducts((prev) =>
          refreshRef.current || pagination.page === 1
            ? updatedProducts
            : [...prev, ...updatedProducts]
        );
        setPagination((prev) => ({
          ...prev,
          total: productsRes.data.total,
          hasMore:
            productsRes.data.total > (prev.page || 1) * PRODUCTS_PER_PAGE,
        }));
        setError(null);
      } catch (e: unknown) {
        showErrorToast(getErrorMessage(e as AxiosError));
        setError(getErrorMessage(e as AxiosError));
      } finally {
        dispatch(hideLoader());
        refreshRef.current = false;
        fetchDataRef.current = false;
      }
    };

    if (fetchDataRef.current) {
      getL2Products();
    }

    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [
    categoryL1Slug,
    categoryL2Slug,
    dispatch,
    filters,
    pagination.page,
    fetchDataRef.current,
  ]);

  const handleRefresh = useCallback(() => {
    refreshRef.current = true;
    setPagination((prev) => ({
      ...prev,
      page: 1,
    }));
    fetchDataRef.current = true;
  }, []);

  const handleEndReached = useCallback(() => {
    fetchDataRef.current = true;
    setPagination((prev) =>
      prev.hasMore
        ? {
            ...prev,
            page: prev.page + 1,
          }
        : prev
    );
  }, []);

  const handleApplyFilters = (appliedFilters: ProductFilterType) => {
    fetchDataRef.current = true;
    setFilters(appliedFilters);
    setPagination((prev) => ({
      ...prev,
      page: 1,
    }));
  };

  const handleApplySort = (sortOption: string | null) => {
    fetchDataRef.current = true;
    setFilters((prev) => ({ ...prev, sort: sortOption || undefined }));
    setPagination((prev) => ({
      ...prev,
      page: 1,
    }));
  };

  if (loader && products.length === 0 && !error)
    return <ProductListLoading count={6} />;

  if (error) {
    return (
      <Retry
        title={`Category: ${categoryL1Slug || "Not specified"} `}
        error={error}
        btnAction={() => {
          setPagination((prev) => ({
            ...prev,
            page: 1,
          }));
          fetchDataRef.current = true;
        }}
      />
    );
  }

  const insets = useSafeAreaInsets();
  return (
    <>
      <SafeAreaView style={[styles.container, { paddingTop: insets.top * -1 }]}>
        <View style={{ flex: 1 }}>
          <Stack.Screen options={{ headerShown: false }} />
          <CustomCategoryHeader
            categoryLabel={
              data?.l2CategoryData?.label || categoryL2Slug || "Category"
            }
            totalItems={pagination.total}
          />
          <GlobalSearch filter={"/" + categoryL1Slug + "/" + categoryL2Slug} />
          {l3Categories.length > 0 ? (
            <L3categoriesSlider
              categoriesL3={l3Categories}
              categoryL2Slug={categoryL2Slug}
              categoryL1Slug={categoryL1Slug} categoriesL2={[]}            />
          ) : null}
          <FlatList
            data={products}
            renderItem={({ item }) => (
              <ProductCard data={item} link={constructProductLink(item)} />
            )}
            keyExtractor={(item, index) => item.id.toString() + index}
            numColumns={2}
            contentContainerStyle={{ padding: 10 }}
            columnWrapperStyle={{ justifyContent: "space-between", gap: 6 }}
            refreshControl={
              <RefreshControl
                refreshing={refreshRef.current}
                onRefresh={handleRefresh}
              />
            }
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.5}
            ListFooterComponent={
              loader ? (
                <ActivityIndicator
                  style={{ margin: 16 }}
                  size="large"
                  color="#007bff"
                />
              ) : null
            }
          />
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-around",
              padding: 10,
            }}
          >
            <TouchableOpacity
              onPress={() => {
                setIsFilterVisible(true);
              }}
              style={styles.button}
            >
              <Text style={styles.buttonText}>FILTER</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setIsSortVisible(true)}
              style={styles.button}
            >
              <Text style={styles.buttonText}>SORT</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      {isFilterVisible ? (
        <View style={{ flex: 1, margin: 0 }}>
          <FilterModal
            visible={isFilterVisible}
            onClose={() => setIsFilterVisible(false)}
            onApply={handleApplyFilters}
            filters={filters}
          />
        </View>
      ) : null}
      {isSortVisible ? (
        <View style={{ flex: 1, margin: 0 }}>
          <SortModal
            visible={isSortVisible}
            onClose={() => setIsSortVisible(false)}
            onApply={handleApplySort}
            appliedSort={filters.sort || null}
          />
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    color: "#dc3545",
    marginBottom: 10,
    textAlign: "center",
    fontSize: 16,
  },
  debugText: {
    color: "#666",
    marginBottom: 5,
    textAlign: "center",
    fontSize: 14,
  },
  retryButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: "#007bff",
    borderRadius: 8,
    marginTop: 15,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  retryText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
  },
  searchBar: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    marginHorizontal: 10,
    marginVertical: 5,
  },
  searchBarInput: {
    color: "grey",
  },
  contentArea: {
    flex: 1,
    flexDirection: "column",
    marginBottom: 80, // Increased margin to prevent buttons from overlapping
    backgroundColor: "#ffffff",
  },
  bottomButtons: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    zIndex: 10, // Ensure buttons are above FlatList content
  },
  button: {
    backgroundColor: "#FF3F6C",
    padding: 16,
    borderRadius: 4,
    width: "48%",
    alignItems: "center",
    elevation: 5,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  listContent: {
    padding: 8,
    flexGrow: 1,
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 8,
    gap: 8,
  },
  loadingMore: {
    marginVertical: 20,
  },
});
