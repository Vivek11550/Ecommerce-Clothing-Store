import HomeHeader from "@/components/cutsom-headers/home-header";
import { getCartProducts } from "@/libs/apis/api-user";
import { getErrorMessage, showErrorToast } from "@/libs/helper";
import { updateCartSlice } from "@/redux/cartSlice";
import { RootState } from "@/redux/store";
import { hideLoader, openLoginModel, showLoader } from "@/redux/uiSlice";
import { Ionicons } from "@expo/vector-icons";
import { AxiosError } from "axios";
import { router, Tabs } from "expo-router";
import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";

export default function TabsLayout() {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user);
  const cart = useSelector((state: RootState) => state.cart);
  const [cartProductCount, setCartProductCount] = useState<number>(0);

  useEffect(() => {
    if (typeof window === "undefined" || !user?._id) return;
    const controller = new AbortController();

    const fetchCartProducts = async () => {
      try {
        dispatch(showLoader());
        const response = await getCartProducts(user._id);
        const cartItemsCount = response.data.data.length || 0;
        setCartProductCount(cartItemsCount);
        dispatch(updateCartSlice({ totalCartItems: cartItemsCount }));
      } catch (error) {
        showErrorToast(getErrorMessage(error as AxiosError));
      } finally {
        dispatch(hideLoader());
      }
    };

    if (cart?.totalCartItems !== null && user._id) {
      setCartProductCount(cart.totalCartItems);
    } else if (user._id) {
      fetchCartProducts();
    }

    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [dispatch, user?._id, cart, user]);

  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarShowLabel: true,
        tabBarStyle: { backgroundColor: "#fff", height: 60 },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = "home-outline";
          if (route.name === "index")
            iconName = focused ? "home" : "home-outline";
          else if (route.name === "cart")
            iconName = focused ? "cart" : "cart-outline";
          else if (route.name === "wishlist")
            iconName = focused ? "heart" : "heart-outline";

          return (
            <>
              <Ionicons
                name={iconName as any}
                size={size || 22}
                color={color}
              />
              {user?._id &&
              route.name === "wishlist" &&
              user?.wishlist?.length > 0 ? (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>
                    {user.wishlist.length}
                  </Text>
                </View>
              ) : null}
              {user?._id && route.name === "cart" && cartProductCount > 0 ? (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>{cartProductCount}</Text>
                </View>
              ) : null}
            </>
          );
        },
        tabBarLabelStyle: {
          fontSize: 12,
        },
        tabBarLabel: ({ focused }) => (
          <Text
            style={{ fontWeight: focused ? "bold" : "normal", fontSize: 12 }}
          >
            {route.name === "index"
              ? "Home"
              : route.name === "cart"
                ? "Cart"
                : route.name === "wishlist"
                  ? "Wishlist"
                  : route.name}
          </Text>
        ),
        tabBarActiveTintColor: "#FFCCCC",
        tabBarInactiveTintColor: "gray",
      })}
    >
      <Tabs.Screen
        name="index"
        options={{ header: () => <HomeHeader />, tabBarLabel: "Home" }}
      />
      <Tabs.Screen
        name="wishlist"
        options={{
          tabBarButton: ({ children, ref, ...restProps }) => (
            <Pressable
              {...restProps}
              onPress={() => {
                if (user?._id) {
                  router.push("/wishlist");
                } else {
                  dispatch(openLoginModel());
                }
              }}
            >
              {children}
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          tabBarButton: ({ children, ref, ...restProps }) => (
            <Pressable
              {...restProps}
              onPress={() => {
                if (user?._id) {
                  router.push("/cart");
                } else {
                  dispatch(openLoginModel());
                }
              }}
            >
              {children}
            </Pressable>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  cartIcon: {
    position: "relative",
  },
  cartBadge: {
    position: "absolute",
    top: -3,
    right: -4,
    backgroundColor: "red",
    borderRadius: 10,
    paddingHorizontal: 4,
    paddingVertical: 1,
    minWidth: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  cartBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "white",
  },
});
