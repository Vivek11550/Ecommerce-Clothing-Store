import { Stack, useLocalSearchParams } from "expo-router";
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
import FilterModal from "@/components/models/FilterModal";
import SortModal from "@/components/models/SortModal";
import GlobalSearch from "@/components/tabs/home/global-search";
import ProductCard from "@/components/ui/product-card/product-list-item";
import ProductListLoading from "@/components/ui/product-card/ProductListLoading";
import Retry from "@/components/ui/Retry";
import { PRODUCTS_PER_PAGE } from "@/libs/constants";
import {
  constructProductLink,
  defaultPagination,
  fetchL3Products,
  getErrorMessage,
  getProductCardData,
  showErrorToast,
  slugToLabel,
} from "@/libs/helper";
import { ProductCardType, ProductDataType } from "@/libs/types/common-types";
import { ProductFilterType } from "@/libs/types/filter-types";
import { PaginationType } from "@/libs/types/public-types";
import { RootState } from "@/redux/store";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { AxiosError } from "axios";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

export default function L3CategoryPage() {
  const params = useLocalSearchParams();
  const categoryL1 = Array.isArray(params.categoryL1)
    ? params.categoryL1[0]
    : params.categoryL1;
  const categoryL2 = Array.isArray(params.categoryL2)
    ? params.categoryL2[0]
    : params.categoryL2;
  const categoryL3 = Array.isArray(params.categoryL3)
    ? params.categoryL3[0]
    : params.categoryL3;
  const dispatch = useDispatch();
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

  useEffect(() => {
    const controller = new AbortController();
    const getL3Products = async () => {
      try {
        dispatch(showLoader());
        const productsRes = await fetchL3Products(
          categoryL3,
          categoryL2,
          categoryL1,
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
      getL3Products();
    }

    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [
    categoryL1,
    categoryL2,
    categoryL3,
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
        title={`Category: ${categoryL1 || "Not specified"} `}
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
            categoryLabel={slugToLabel(categoryL3)}
            totalItems={pagination.total}
          />
          <GlobalSearch
            filter={"/" + categoryL1 + "/" + categoryL2 + "/" + categoryL3}
          />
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
    marginBottom: 80,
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
    zIndex: 10,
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
