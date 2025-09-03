import { RelativePathString, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

import { updateCartSlice } from "@/redux/cartSlice";
import { RootState } from "@/redux/store";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import RazorpayCheckout from "react-native-razorpay";

import {
  createOrder,
  paymentFail,
  removeTempOrder,
  verifyPayment,
} from "@/libs/apis/api-chekout";

import {
  getErrorMessage,
  showErrorToast,
  showSuccessToast,
} from "@/libs/helper";

import {
  cartOrdersStateTypes,
  CreateOrderDataType,
} from "@/libs/types/user-types";

import { PaymentFailedResponse } from "@/libs/types/chekout-types";
import { AxiosError } from "axios";

const LOGO_URL = "https://example.com/your_app_logo.png";

const PaymentButton = ({
  cartOrdersState,
}: {
  cartOrdersState: cartOrdersStateTypes;
}) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const user = useSelector((state: RootState) => state.user);
  const cart = useSelector((state: RootState) => state.cart);

  const [isProcessing, setIsProcessing] = useState(false);

  const handlePaymentFail = async (errorData: PaymentFailedResponse) => {
    try {
      dispatch(showLoader());
      await paymentFail(errorData);
    } catch (err) {
      console.log("Payment fail logging failed", err);
    } finally {
      dispatch(hideLoader());
      showErrorToast("Payment failed. Please try again.");
    }
  };

  const deleteTempOrder = async (orderId: string) => {
    try {
      dispatch(showLoader());
      await removeTempOrder(orderId);
    } catch (err) {
      console.log("Temp order deletion failed", err);
    } finally {
      dispatch(hideLoader());
    }
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    let orderId: string | undefined;

    try {
      dispatch(showLoader());

      if (!cart?.shippingAddress || !cart?.billingAddress) {
        showErrorToast("Please select shipping and billing addresses.");
        router.push("/(checkout)/address" as RelativePathString);
        return;
      }

      const createOrderData: CreateOrderDataType = {
        ...cartOrdersState,
        shippingAddress: cart.shippingAddress,
        billingAddress: cart.billingAddress,
        total: cartOrdersState.priceData.effectivePrice,
      };

      const response = await createOrder(createOrderData);
      orderId = response.data.data;

      if (!orderId) {
        throw new Error("Order creation failed: No order ID received.");
      }

      const options = {
        key: process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID as string,
        amount: cartOrdersState.priceData.effectivePrice * 100,
        currency: "INR",
        name: "Trendy Threads",
        description: "Order Payment",
        order_id: orderId,
        image: LOGO_URL,
        prefill: {
          name: `${user?.first_name ?? ""} ${user?.last_name ?? ""}`,
          email: user?.email ?? "",
          contact: user?.phone ?? "",
        },
        theme: {
          color: "#FFD6D6",
        },
      };

      const paymentResponse = await RazorpayCheckout.open(options);

      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
        paymentResponse;

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        throw new Error("Incomplete payment response.");
      }

      await verifyPayment({
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      });

      showSuccessToast("Order placed successfully!");

      dispatch(
        updateCartSlice({
          itemState: [],
          promoCode: "",
          couponId: "",
          totalCartItems: Math.max(
            0,
            (cart.totalCartItems ?? 0) -
              (cartOrdersState.cartOrders?.length ?? 0)
          ),
        })
      );

      router.replace("/(user)/MyOrders" as RelativePathString);
    } catch (error: any) {
      console.log("Payment Error:", error);

      if (orderId) {
        if (error.code === 0) {
          await deleteTempOrder(orderId);
          showErrorToast("Payment cancelled by user.");
        } else {
          await handlePaymentFail(error.description || error.message);
        }
      } else {
        showErrorToast(getErrorMessage(error as AxiosError));
      }
    } finally {
      dispatch(hideLoader());
      setIsProcessing(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={handlePayment}
        disabled={isProcessing}
        style={[styles.button, isProcessing && styles.buttonDisabled]}
      >
        {isProcessing ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={styles.buttonText}>
            Pay ₹{cartOrdersState.priceData.effectivePrice.toFixed(2)}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: "#F5F5F5",
    borderTopWidth: 1,
    borderTopColor: "#EEE",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  button: {
    backgroundColor: "#E40046",
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
});

export default PaymentButton;
