import GradientHeader from "@/components/cutsom-headers/Header";
import ProgressStepper from "@/components/user/orders/progress-stepper";
import { getOrderById } from "@/libs/apis/api-user";
import { ORDER_STATUS } from "@/libs/constants";
import {
  capitalize,
  formatAddress,
  getErrorMessage,
  getSteperStatus,
  isCancelledOrRefunded,
  showErrorToast,
} from "@/libs/helper";
import { OrderType } from "@/libs/types/user-types";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import axios, { AxiosError } from "axios";
import { Stack, useLocalSearchParams } from "expo-router";
import {
  BadgeCheck,
  CalendarCheck2,
  CircleSlash,
  PackageIcon,
  PackageOpen,
  RefreshCw,
  Send,
  Truck,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

export default function OrderDetailsScreen() {
  const { orderId } = useLocalSearchParams();
  const dispatch = useDispatch();
  const [order, setOrder] = useState<OrderType | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const getOrdersHandler = async () => {
      try {
        dispatch(showLoader());
        const response = await getOrderById(orderId as string, controller);
        const order = response.data?.data;
        setOrder(order);
        dispatch(hideLoader());
      } catch (e) {
        dispatch(hideLoader());
        if (axios.isAxiosError(e)) {
          if (!e.name || e.name !== "CanceledError") {
            showErrorToast(getErrorMessage(e as AxiosError));
          }
        }
      }
    };

    if (orderId) {
      getOrdersHandler();
    }

    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [dispatch, orderId]);

  if (!order) return <Text style={styles.loadingText}>Loading...</Text>;

  const stepData = isCancelledOrRefunded(order.orderStatuses)
    ? [
        {
          label: capitalize(ORDER_STATUS.NEW),
          status: getSteperStatus(order.orderStatuses, ORDER_STATUS.NEW),
          icon: <PackageIcon />,
        },
        {
          label: capitalize(ORDER_STATUS.CANCELED),
          status: getSteperStatus(order.orderStatuses, ORDER_STATUS.CANCELED),
          icon: <CircleSlash />,
        },
        {
          label: capitalize(ORDER_STATUS.REFUNDED),
          status: getSteperStatus(order.orderStatuses, ORDER_STATUS.REFUNDED),
          icon: <RefreshCw />,
        },
      ]
    : [
        {
          label: capitalize(ORDER_STATUS.NEW),
          status: getSteperStatus(order.orderStatuses, ORDER_STATUS.NEW),
          icon: <PackageIcon />,
        },
        {
          label: capitalize(ORDER_STATUS.AWB_ASSIGNED),
          status: getSteperStatus(
            order.orderStatuses,
            ORDER_STATUS.AWB_ASSIGNED
          ),
          icon: <BadgeCheck />,
        },
        {
          label: capitalize(ORDER_STATUS.PICKUP_SCHEDULED),
          status: getSteperStatus(
            order.orderStatuses,
            ORDER_STATUS.PICKUP_SCHEDULED
          ),
          icon: <CalendarCheck2 />,
        },
        {
          label: capitalize(ORDER_STATUS.SHIPPED),
          status: getSteperStatus(order.orderStatuses, ORDER_STATUS.SHIPPED),
          icon: <Send />,
        },
        {
          label: capitalize(ORDER_STATUS.OUT_FOR_DELIVERY),
          status: getSteperStatus(
            order.orderStatuses,
            ORDER_STATUS.OUT_FOR_DELIVERY
          ),
          icon: <Truck />,
        },
        {
          label: capitalize(ORDER_STATUS.DELIVERED),
          status: getSteperStatus(order.orderStatuses, ORDER_STATUS.DELIVERED),
          icon: <PackageOpen />,
        },
      ];

  const insets = useSafeAreaInsets();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <GradientHeader title="Oder details" wishlist={true} />
      <SafeAreaView
        style={[styles.safeAreaContainer, { paddingTop: insets.top * -1 }]}
      >
        <ScrollView style={styles.container}>
          <Text style={styles.orderId}>
            Order ID: <Text style={styles.orderIdBold}>#{order.orderId}</Text>
          </Text>

          <ProgressStepper data={stepData} />

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Billing Address</Text>
            <Text style={styles.name}>{order.billingAddress.fullName}</Text>
            <Text style={styles.subText}>
              {formatAddress(order.billingAddress)}
            </Text>
            <Text style={styles.label}>Email:</Text>
            <Text
              onPress={() => Linking.openURL(`mailto:${order.userId?.email}`)}
              style={styles.link}
            >
              {order.userId?.email}
            </Text>
            <Text style={styles.label}>Phone:</Text>
            <Text
              onPress={() =>
                Linking.openURL(`tel:+91${order.billingAddress.phone}`)
              }
              style={styles.link}
            >
              +91 {order.billingAddress.phone}
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Shipping Address</Text>
            <Text style={styles.name}>{order.shippingAddress.fullName}</Text>
            <Text style={styles.subText}>
              {formatAddress(order.shippingAddress)}
            </Text>
            <Text style={styles.label}>Email:</Text>
            <Text
              onPress={() => Linking.openURL(`mailto:${order.userId?.email}`)}
              style={styles.link}
            >
              {order.userId?.email}
            </Text>
            <Text style={styles.label}>Phone:</Text>
            <Text
              onPress={() =>
                Linking.openURL(`tel:+91${order.shippingAddress.phone}`)
              }
              style={styles.link}
            >
              +91 {order.shippingAddress.phone}
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Payment Summary</Text>
            <View style={styles.paymentRow}>
              <Text style={styles.subText}>Total MRP:</Text>
              <Text style={styles.value}>
                ₹{order.priceData.mrp.toFixed(2)}
              </Text>
            </View>
            <View style={styles.paymentRow}>
              <Text style={styles.subText}>Discount:</Text>
              <Text style={styles.value}>
                -₹{order.priceData.discountOnMrp?.toFixed(2)}
              </Text>
            </View>
            {order.priceData.discountOnCoupon ? (
              <View style={styles.paymentRow}>
                <Text style={styles.subText}>Coupon Discount:</Text>
                <Text style={styles.value}>
                  -₹{order.priceData.discountOnCoupon.toFixed(2)}
                </Text>
              </View>
            ) : null}
            {order.appliedCoupon?.promoCode ? (
              <View style={styles.paymentRow}>
                <Text style={styles.subText}>Coupon Code:</Text>
                <Text style={styles.value}>
                  {order.appliedCoupon.promoCode}
                </Text>
              </View>
            ) : null}
            <View style={styles.paymentRow}>
              <Text style={styles.subText}>Shipping Charges:</Text>
              <Text style={styles.value}>
                ₹{order.priceData.deliveryCharges.toFixed(2)}
              </Text>
            </View>
            <View style={[styles.paymentRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>
                ₹{order.priceData.effectivePrice.toFixed(2)}
              </Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Products</Text>
            <FlatList
              data={order.orderItems}
              keyExtractor={(item) => item._id}
              scrollEnabled={false}
              renderItem={({ item }) => {
                console.log("Image URL:", item.picture);

                return (
                  <>
                    <Text style={styles.name}>{item.title}</Text>
                    <View style={styles.productRow}>
                      <Image
                        source={{
                          uri:
                            `${process.env.EXPO_PUBLIC_APP_BASE_PATH ?? ""}`.replace(
                              /\/$/,
                              ""
                            ) +
                            "/" +
                            `${item.picture ?? ""}`.replace(/^\//, ""),
                        }}
                        style={styles.productImage}
                        resizeMode="contain"
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.subText}>
                          Color: {item.color.label}
                        </Text>
                        <Text style={styles.subText}>
                          Size: {item.size.toUpperCase()}
                        </Text>
                        <Text style={styles.subText}>Qty: {item.quantity}</Text>
                      </View>
                      <View>
                        <Text style={styles.subText}>
                          MRP: ₹{item.mrp.toFixed(2)}
                        </Text>
                        <Text style={styles.subText}>
                          Discount: {item.discountPercent}%
                        </Text>
                        <Text style={styles.subText}>
                          Total: ₹{item.totalAmount.toFixed(2)}
                        </Text>
                      </View>
                    </View>
                  </>
                );
              }}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeAreaContainer: { flex: 1, backgroundColor: "#ffffff" },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
    backgroundColor: "#fff",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  backText: {
    marginLeft: 8,
    fontSize: 16,
    color: "#333",
    fontWeight: "600",
  },
  orderId: {
    textAlign: "center",
    fontSize: 14,
    marginBottom: 16,
    color: "#444",
  },
  orderIdBold: {
    fontWeight: "bold",
    color: "#222",
  },
  card: {
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#111",
  },
  name: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
    marginTop: 6,
    color: "#444",
  },
  subText: {
    fontSize: 13,
    color: "#666",
  },
  link: {
    fontSize: 13,
    color: "#007BFF",
    marginBottom: 4,
  },
  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 3,
  },
  value: {
    fontSize: 13,
    color: "#222",
  },
  totalRow: {
    marginTop: 8,
    borderTopWidth: 1,
    borderColor: "#ddd",
    paddingTop: 6,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#000",
  },
  totalValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#000",
  },
  productRow: {
    flexDirection: "row",
    gap: 30,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  productImage: {
    width: 60,
    height: 60,
    marginRight: 10,
    borderRadius: 6,
    backgroundColor: "#fff",
  },
  loadingText: {
    textAlign: "center",
    marginTop: 30,
    color: "#666",
    fontSize: 16,
  },
});
