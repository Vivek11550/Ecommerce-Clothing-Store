import Resetpassword from "@/components/auth/reset-password";
import { Stack } from "expo-router";
import React from "react";
import { View } from "react-native";

export default function ResetPasswordPage () {
  return (
    <View>
      <Stack.Screen options={{ headerShown: false }} />
      <Resetpassword />
    </View>
  );
};


