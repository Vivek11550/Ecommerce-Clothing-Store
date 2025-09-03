import Passwordlogin from "@/components/auth/password-login";
import GradientHeader from "@/components/cutsom-headers/Header";
import { Stack } from "expo-router";
import React from "react";
import { View } from "react-native";

const PasswordLoginPage = () => {
  return (
    <View>
      <Stack.Screen options={{ headerShown: false }} />
      <GradientHeader title={"password login"}/>
      <Passwordlogin />
    </View>
  );
};

export default PasswordLoginPage;
