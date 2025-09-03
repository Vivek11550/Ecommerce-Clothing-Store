import GradientHeader from "@/components/cutsom-headers/Header";
import Userwishlist from "@/components/user/wishlist/userwishlist";
import { Stack } from "expo-router";
import React from "react";
import { View } from "react-native";

export default function Wishlist() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "fffff",
      }}
    >
      <GradientHeader title="Wishlist" route="/(tabs)" wishlist={false} />
      <Stack.Screen options={{ headerShown: false }} />
      <Userwishlist />
    </View>
  );
}
