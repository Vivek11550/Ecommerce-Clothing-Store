import GradientHeader from "@/components/cutsom-headers/Header";
import CartPage from "@/components/user/cart/usercart";
import { Stack } from "expo-router";
import React from "react";
import { View } from "react-native";

export default function Cartscreen() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        backgroundColor: "white",
      }}
    >
      <GradientHeader title="Cart" route="/(tabs)" wishlist={true} />
      <Stack.Screen options={{ headerShown: false }} />
      <CartPage />
    </View>
  );
}
