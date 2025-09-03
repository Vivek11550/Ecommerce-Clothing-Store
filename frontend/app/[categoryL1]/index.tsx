import CustomCategoryHeader from "@/components/cutsom-headers/categories-header";
import L2categoriesSlider from "@/components/home/category-l2-slider";
import GlobalSearch from "@/components/tabs/home/global-search";
import Retry from "@/components/ui/Retry";
import {
  constructProductLink,
  defaultPagination,
  fetchL1Products,
  fetchL2Categories,
  formatCatSliderData,
  getErrorMessage,
  getProductCardData,
  showErrorToast,
} from "@/libs/helper";
import { PaginationType, SliderCategoryType } from "@/libs/types/public-types";
import { RootState } from "@/redux/store";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { AxiosError } from "axios";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import FilterModal from "../../components/models/FilterModal";
import SortModal from "../../components/models/SortModal";
import ProductCard from "../../components/ui/product-card/product-list-item";
import ProductListLoading from "../../components/ui/product-card/ProductListLoading";
import { PRODUCTS_PER_PAGE } from "../../libs/constants";
import type {
  CategoryResponseType,
  ProductCardType,
  ProductDataType,
} from "../../libs/types/common-types";
import { ProductFilterType } from "../../libs/types/filter-types";

export default function L1CategoryPage() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const dispatch = useDispatch();
  const categoryL1Slug: string = Array.isArray(params.categoryL1)
    ? params.categoryL1[0]
    : params.categoryL1;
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
  const [l1CategoryData, setL1CategoryData] =
    useState<CategoryResponseType | null>(null);
  const [l2Categories, setL2Categories] = useState<SliderCategoryType[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const getL2Categories = async () => {
      try {
        dispatch(showLoader());
        const catResponse = await fetchL2Categories(categoryL1Slug);
        if (!catResponse.data?.l1?._id) {
          router.push("/404");
          return;
        }
        setL1CategoryData(catResponse.data.l1);
        const formedL2Cat: SliderCategoryType[] = formatCatSliderData(
          catResponse.data.l2
        );
        setL2Categories(formedL2Cat);
      } catch (e: unknown) {
        showErrorToast(getErrorMessage(e as AxiosError));
      } finally {
        dispatch(hideLoader());
      }
    };

    if (categoryL1Slug) {
      getL2Categories();
    }

    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [dispatch, categoryL1Slug]);

  useEffect(() => {
    const controller = new AbortController();
    const getL1Products = async () => {
      try {
        dispatch(showLoader());
        const productsRes = await fetchL1Products(categoryL1Slug, {
          ...filters,
          page: (pagination.page || 1).toString(),
        });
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
      getL1Products();
    }

    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [
    categoryL1Slug,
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
    console.log("L1CategoryPage", router);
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
              l1CategoryData?.label || categoryL1Slug || "Category"
            }
            totalItems={pagination.total}
          />

          <ScrollView>
            <GlobalSearch filter={"/" + categoryL1Slug} />
            {l2Categories.length > 0 ? (
              <L2categoriesSlider
                categoriesL2={l2Categories}
                categoryL1Slug={categoryL1Slug} categoriesL3={[]} categoryL2Slug={""}              />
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
          </ScrollView>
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

  header: {
    padding: 15,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    paddingBottom: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#333",
    marginBottom: 5,
  },
  breadcrumbText: {
    fontSize: 13,
    color: "#777",
  },
  contentArea: {
    flex: 1,
    flexDirection: "column",
    marginBottom: 28,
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
  },
  button: {
    backgroundColor: "#FF3F6C",
    padding: 13,
    borderRadius: 4,
    width: "49%",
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
