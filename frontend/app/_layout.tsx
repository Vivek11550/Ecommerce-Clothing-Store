import Login from "@/components/layout/Login";
import { enableScreens } from 'react-native-screens';
enableScreens();
import { Stack } from "expo-router";
import React from "react";
import "react-native-get-random-values";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { Provider } from "react-redux";
import AuthProvider from "../components/auth/AuthProvider";
import GlobalLoader from "../components/layout/Loader";
import store from "../redux/store";
import useNetwork from "@/libs/hooks/useNetwork";
import OfflineScreen from "@/components/layout/OfflineScreen";
import * as Notifications from "expo-notifications";
import { NotificationProvider } from "@/context/NotificationContext";


Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true, 
    shouldShowList: true,   
  }),
});

export default function RootLayout() {
  const isConnected = useNetwork();



  return (
      <NotificationProvider>
    <SafeAreaProvider>
      <Provider store={store}>
        <AuthProvider>
          {!isConnected ? (
            <OfflineScreen />
          ) : (
            <>
              <Stack>
                <Stack.Screen name="index" options={{ headerShown: false }} />
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen
                  name="(user)/profile"
                  options={{ headerShown: false }}
                />
                <Stack.Screen
                  name="(checkout)/payment/index"
                  options={{ headerShown: false }}
                />
                <Stack.Screen name="notification" />
                <Stack.Screen
                  name="order-details"
                  options={{ headerShown: false }}
                />
              </Stack>
              <GlobalLoader />
              <Toast />
              <Login />
            </>
         )} 
        </AuthProvider>
      </Provider>
    </SafeAreaProvider>
    </NotificationProvider>
  );
}
