import { RootState } from "@/redux/store";
import { openLoginModel } from "@/redux/uiSlice";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import React from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";

const ReviewsHeader = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const user = useSelector((state: RootState) => state.user);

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
      style={styles.gradientBackground}
    >
      <SafeAreaView style={styles.headerContentContainer}>
        <View style={styles.leftContainer}>
          <TouchableOpacity onPress={() => router.back()}>
            <ArrowLeft color="black" size={24} />
          </TouchableOpacity>
          <View>
            <View>
              <Text style={styles.title}>All Reviews</Text>
            </View>
          </View>
        </View>

        <View style={styles.rightContainer}>
          <TouchableOpacity onPress={wishlistClick}>
            <Ionicons name="heart-outline" size={24} color="black" />
          </TouchableOpacity>

          <TouchableOpacity onPress={cartClick} style={styles.cartIcon}>
            <Ionicons name="cart-outline" size={24} color="black" />
            {user?._id ? (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>3</Text>
              </View>
            ) : null}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBackground: {
    width: "100%",
    height: 110,
  },
  headerContentContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
  },
  leftContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginLeft: 10,
  },

  title: {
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
    marginRight: 10,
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

export default ReviewsHeader;
