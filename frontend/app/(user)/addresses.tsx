import GradientHeader from "@/components/cutsom-headers/Header";
import AddressListUser from "@/components/user/profileAddress/UserAddressList";
import { Stack } from "expo-router";
import React from "react";
import { StyleSheet } from "react-native";

export default function Addresses() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <GradientHeader title="Address" />
      <AddressListUser />
    </>
  );
}

const styles = StyleSheet.create({});
