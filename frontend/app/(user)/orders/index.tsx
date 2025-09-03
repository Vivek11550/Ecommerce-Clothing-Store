import GradientHeader from "@/components/cutsom-headers/Header";
import Retry from "@/components/ui/Retry";
import RenderOrderItem from "@/components/user/orders/order-item";
import { getUserOrders } from "@/libs/apis/api-user";
import { PRODUCTS_PER_PAGE } from "@/libs/constants";
import {
  defaultPagination,
  getErrorMessage,
  showErrorToast,
} from "@/libs/helper";
import { PaginationType } from "@/libs/types/public-types";
import { UserOrderType } from "@/libs/types/user-types";
import { RootState } from "@/redux/store";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import axios, { AxiosError } from "axios";
import { Stack } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

export default function myorders() {
  const dispatch = useDispatch();
  const [orders, setOrders] = useState<UserOrderType[]>([]);
  const refreshRef = useRef<boolean>(false);
  const fetchDataRef = useRef<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] =
    useState<PaginationType>(defaultPagination);
  const loader = useSelector((state: RootState) => state.ui.loading);

  useEffect(() => {
    const controller = new AbortController();
    const getOrdersHandler = async () => {
      try {
        dispatch(showLoader());
        const response = await getUserOrders(pagination);
        const { orders, total } = response.data.data;
        setOrders((prev) =>
          refreshRef.current || pagination.page === 1
            ? [...orders]
            : [...prev, ...orders]
        );
        setPagination((prev) => ({
          ...prev,
          total: total,
          hasMore: total > (prev.page || 1) * PRODUCTS_PER_PAGE,
        }));
        setError(null);
      } catch (e) {
        if (axios.isAxiosError(e)) {
          if (!e.name || e.name !== "CanceledError") {
            showErrorToast(getErrorMessage(e as AxiosError));
          }
        }
        setError(getErrorMessage(e as AxiosError));
      } finally {
        refreshRef.current = false;
        fetchDataRef.current = false;
        dispatch(hideLoader());
      }
    };

    if (fetchDataRef.current) {
      getOrdersHandler();
    }

    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [pagination.page, dispatch]);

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

  if (error) {
    return (
      <Retry
        title="My Orders"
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
    <SafeAreaView style={[styles.container, { paddingTop: insets.top * -1 }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ flex: 1 }}>
        <GradientHeader title="oders" wishlist={true} />
        <FlatList
          data={orders}
          renderItem={({ item, index }) => (
            <RenderOrderItem order={item} index={index} />
          )}
          keyExtractor={(item, index) => item?._id?.toString() + " " + index}
          numColumns={1}
          contentContainerStyle={{
            padding: 10,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshRef.current}
              onRefresh={handleRefresh}
            />
          }
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.9}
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
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
});
