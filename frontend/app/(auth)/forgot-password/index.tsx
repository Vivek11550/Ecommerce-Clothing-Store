import ForgetPasswordScreen from "@/components/auth/forget-password";
import GradientHeader from "@/components/cutsom-headers/Header";
import { Stack } from "expo-router";
import React from "react";
import { View } from "react-native";

const ForgetPasswordPage = () => {
  return (
    <View>
      <Stack.Screen options={{ headerShown: false }} />
      <GradientHeader title={"Account recovery"}/>
      <ForgetPasswordScreen />
    </View>
  );
};

export default ForgetPasswordPage;
