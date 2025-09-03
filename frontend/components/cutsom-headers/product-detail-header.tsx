import { getCartProducts } from "@/libs/apis/api-user";
import { getErrorMessage, showErrorToast } from "@/libs/helper";
import { images } from "@/libs/static-assests";
import { updateCartSlice } from "@/redux/cartSlice";
import { RootState } from "@/redux/store";
import { hideLoader, openLoginModel, showLoader } from "@/redux/uiSlice";
import { Ionicons } from "@expo/vector-icons";
import { AxiosError } from "axios";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";

export default function CustomHeaderproduct() {
  const dispatch = useDispatch();
  const router = useRouter();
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
        console.log("response CustomHeaderproduct", response);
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

  const wishlistClick = () => {
    if (user?._id) {
      router.replace("/wishlist");
    } else {
      dispatch(openLoginModel());
    }
  };

  const cartClick = () => {
    if (user?._id) {
      router.replace("/(tabs)/cart");
    } else {
      dispatch(openLoginModel());
    }
  };

  return (
    <LinearGradient
      colors={["#FFCCCC", "#FFFFFF"]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.headerContainer}
    >
      <View style={styles.leftContainer}>
        <TouchableOpacity onPress={() => router.replace("/(tabs)")}>
          <ArrowLeft color="black" />
        </TouchableOpacity>

        <View>
          <images.LogoSVG width={120} height={120} />
        </View>
      </View>

      <View style={styles.rightContainer}>
     <TouchableOpacity onPress={wishlistClick}>
                <Ionicons name="heart-outline" size={24} color="black" />
                {user?._id && user?.wishlist && user?.wishlist?.length > 0 ? (
                  <View style={styles.cartBadge}>
                    <Text style={styles.cartBadgeText}>
                      {user?.wishlist?.length}
                    </Text>
                  </View>
                ) : null}
              </TouchableOpacity>

        <TouchableOpacity onPress={cartClick} style={styles.cartIcon}>
          <Ionicons name="cart-outline" size={24} color="black" />
          {user?._id && cartProductCount > 0 ? (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartProductCount}</Text>
            </View>
          ) : null}
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    height: 120,
    paddingHorizontal: 10,
    paddingTop: 60,
  },
  leftContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  itemCount: {
    fontSize: 13,
    color: "#666",
  },
  rightContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginRight: 7,
  },
  cartIcon: {
    position: "relative",
  },
  cartBadge: {
    position: "absolute",
    top: -6,
    right: -6,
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
