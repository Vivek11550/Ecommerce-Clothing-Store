import CheckoutAddressHeader from "@/components/cutsom-headers/Checkout-address-header";
import Addresslist from "@/components/user/checkout/address/address-list";
import { Stack } from "expo-router";
import React from "react";
import { View } from "react-native";

const Chekoutaddress = () => {
  return (
    <View>
      <Stack.Screen options={{ headerShown: false }} />
      <CheckoutAddressHeader />
      <Addresslist />
    </View>
  );
};

export default Chekoutaddress;
