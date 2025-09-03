import { RelativePathString, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import PriceCart from "../../../components/user/cart/PriceCart";

import { RootState } from "@/redux/store";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { useDispatch, useSelector } from "react-redux";

import CheckoutPaymentHeader from "@/components/cutsom-headers/Checkout-payment-header";
import { getCartOrders } from "@/libs/apis/api-user";
import {
  getErrorMessage,
  getFormattedDate,
  showErrorToast,
} from "@/libs/helper";
import {
  CartOrdersDataTypes,
  cartOrdersStateTypes,
} from "@/libs/types/user-types";
import axios, { AxiosError } from "axios";

import PaymentButton from "@/components/user/checkout/payment/payment-button";
import { APP_BASE_PATH } from "@/libs/apis/api-path";

const { width: screenWidth } = Dimensions.get("window");

export default function PaymentPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const cart = useSelector((state: RootState) => state.cart);
  const [cartOrders, setCartOrders] = useState<CartOrdersDataTypes | null>(
    null
  );
  const fetchRef = useRef<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);

  const cartOrdersState: cartOrdersStateTypes | null = cartOrders
    ? {
        ...cartOrders,
        cartOrders: cartOrders.cartItems.map((item) => ({
          itemId: item.itemId,
          quantity: item.quantity,
          isSelected: item.isSelected,
        })),
      }
    : null;

  useEffect(() => {
    if (!fetchRef.current) {
      return;
    }

    const controller = new AbortController();
    const getCart = async () => {
      dispatch(showLoader());
      setLoading(true);
      try {
        const query = new URLSearchParams();
        query.append("selected", "true");
        query.append("estimated_date", "true");
        const response = await getCartOrders(cart, controller, query);
        fetchRef.current = false;
        const ordersData: CartOrdersDataTypes | null = response?.data?.data;

        if (!ordersData?.cartItems?.length) {
          router.push("/(tabs)/cart" as RelativePathString);
          showErrorToast(
            "Your cart is empty. Please add items before proceeding to checkout."
          );
          return;
        }
        setCartOrders(ordersData);
      } catch (error) {
        router.push("/user/checkout/cart" as RelativePathString);
        if (axios.isAxiosError(error)) {
          if (!error.name || error.name !== "CanceledError") {
            showErrorToast(getErrorMessage(error as AxiosError));
          }
        }
        setCartOrders(null);
      } finally {
        dispatch(hideLoader());
        setLoading(false);
      }
    };

    if (cart?.shippingAddress && cart?.billingAddress) {
      getCart();
    } else {
      router.push("/(checkout)/address" as RelativePathString);
      showErrorToast("Please select your shipping and billing addresses.");
    }
    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [router, dispatch, cart]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E40046" />
        <Text style={styles.loadingText}>Loading payment details...</Text>
      </View>
    );
  }

  if (!cartOrders) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.noDataText}>No order details available.</Text>
      </View>
    );
  }

  

  return (
    <View style={styles.fullScreenContainer}>
      <CheckoutPaymentHeader />
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          {cartOrders.cartItems.map((item) => (
            <TouchableOpacity
              key={item.itemId}
              onPress={() => router.push(item.link as RelativePathString)}
              style={styles.cartItemCard}
            >
              <Image
                source={{
                  uri: `${process.env.EXPO_PUBLIC_APP_BASE_PATH}/${item.pictures.replace(/\\/g, "/")}`,
                }}
                alt={item.title}
                style={styles.cartItemImage}
                resizeMode="cover"
              />

              <View style={styles.cartItemDetails}>
                <Text style={styles.cartItemTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <View style={styles.colorSizeRow}>
                  <View
                    style={[
                      styles.colorCircle,
                      item.color.value === "multi"
                        ? styles.multiColorIndicator
                        : { backgroundColor: item.color.value },
                    ]}
                  />
                  <Text style={styles.cartItemText}>{item.color.label}</Text>
                  <Text style={styles.cartItemText}>
                    Size: {item.size.toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.cartItemText}>
                  Quantity: {item.quantity}
                </Text>
                <Text style={styles.cartItemPrice}>
                  <Text style={styles.cartItemSellingPrice}>
                    ₹{item.sellingPrice.toFixed(2)}/-
                  </Text>
                  {item?.discountAmt ? (
                    <>
                      <Text style={styles.cartItemMrp}>
                        {" "}
                        ₹{item.mrp.toFixed(2)}/-
                      </Text>
                      <Text style={styles.cartItemDiscountPercent}>
                        {" "}
                        ({item.discountPercent}% OFF)
                      </Text>
                    </>
                  ) : null}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Address and Delivery Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Shipping Address</Text>
          <View style={styles.addressCard}>
            <Text style={styles.addressText}>
              {cart?.shippingAddress?.fullName}
            </Text>
            <Text style={styles.addressText}>
              {cart?.shippingAddress?.address1},{" "}
              {cart?.shippingAddress?.address2 &&
                `${cart?.shippingAddress?.address2}, `}
              {cart?.shippingAddress?.city}, {cart?.shippingAddress?.state}-
              {cart?.shippingAddress?.zip}
            </Text>
            <Text style={styles.addressText}>
              Phone: {cart?.shippingAddress?.phone}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Billing Address</Text>
          <View style={styles.addressCard}>
            <Text style={styles.addressText}>
              {cart?.billingAddress?.fullName}
            </Text>
            <Text style={styles.addressText}>
              {cart?.billingAddress?.address1},{" "}
              {cart?.billingAddress?.address2 &&
                `${cart?.billingAddress?.address2}, `}
              {cart?.billingAddress?.city}, {cart?.billingAddress?.state}-
              {cart?.billingAddress?.zip}
            </Text>
            <Text style={styles.addressText}>
              Phone: {cart?.billingAddress?.phone}
            </Text>
          </View>

          <Text style={styles.deliveryEstimateText}>
            Estimated delivery by{" "}
            <Text style={styles.deliveryEstimateDate}>
              {cartOrders?.estimateDeliveryDate
                ? getFormattedDate(cartOrders?.estimateDeliveryDate)
                : "-"}
            </Text>
          </Text>
        </View>

        {cartOrders?.priceData && cartOrdersState && (
          <View style={styles.priceCartContainer}>
            <PriceCart
              data={cartOrders.priceData}
              cartOrdersState={cartOrdersState}
            />
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <View style={styles.bottomFixedButtonContainer}>
        {cartOrdersState && <PaymentButton cartOrdersState={cartOrdersState} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreenContainer: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#555",
  },
  noDataText: {
    fontSize: 18,
    color: "#888",
    textAlign: "center",
    marginTop: 20,
  },
  scrollViewContent: {
    padding: 15,
    paddingBottom: 50,
  },
  sectionContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 15,
    marginBottom: 15, // Space between sections
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 10,
  },
  // Cart Item Card Styles
  cartItemCard: {
    flexDirection: "row",
    gap: 15,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0", // Light separator
    alignItems: "center",
  },
  cartItemImage: {
    width: 80,
    height: 80,
    borderRadius: 4,
    resizeMode: "cover",
  },
  cartItemDetails: {
    flex: 1,
    justifyContent: "center",
  },
  cartItemTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  colorSizeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 4,
  },
  colorCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  multiColorIndicator: {
    backgroundColor: "transparent",
    borderStyle: "dashed",
    borderColor: "#888",
  },
  cartItemText: {
    fontSize: 13,
    color: "#666",
  },
  cartItemPrice: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 5,
  },
  cartItemSellingPrice: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#333",
  },
  cartItemMrp: {
    fontSize: 12,
    color: "#999",
    textDecorationLine: "line-through",
    marginLeft: 5,
  },
  cartItemDiscountPercent: {
    fontSize: 11,
    color: "#22C55E", // Green
    marginLeft: 3,
  },
  // Address Card Styles
  addressCard: {
    backgroundColor: "#F9F9F9", // Slightly different background for address cards
    borderRadius: 6,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#eee",
  },
  addressText: {
    fontSize: 14,
    color: "#555",
    lineHeight: 20,
  },
  deliveryEstimateText: {
    fontSize: 14,
    color: "#666",
    marginTop: 10,
    fontWeight: "500",
  },
  deliveryEstimateDate: {
    fontWeight: "bold",
    color: "#333",
  },
  priceCartContainer: {
    marginTop: 15,
    marginBottom: 15,
  },
  bottomSpacer: {
    height: 80,
    width: "100%",
  },
  bottomFixedButtonContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFF",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 8,
    alignItems: "center",
    zIndex: 10, 
  },
});