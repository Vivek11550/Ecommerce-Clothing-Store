import { RootState } from "@/redux/store";
import { openLoginModel } from "@/redux/uiSlice";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ArrowLeft } from "lucide-react-native";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

type HeaderProps = {
  title: string;
  route?: any;
  wishlist?: boolean;
};

const GradientHeader: React.FC<HeaderProps> = ({ title, route, wishlist }) => {
  const user = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();

  const wishlistClick = () => {
    if (user?._id) {
      router.push("/wishlist");
    } else {
      dispatch(openLoginModel());
    }
  };

  const handleBackPress = () => {
    try {
      if (route) {
        router.replace(route);
      } else {
        router.back();
      }
    } catch (err) {
      router.replace("/(tabs)");
    }
  };

  return (
    <LinearGradient
      colors={["#FFCCCC", "#FFFFFF"]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.headerContainer}
    >
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <View style={styles.innerContainer}>
          {/* Back Button and Title */}
          <View style={styles.leftContainer}>
            <TouchableOpacity
              onPress={handleBackPress}
              style={styles.backButton}
            >
              <ArrowLeft color="black" />
            </TouchableOpacity>
            <Text style={styles.title}>{title}</Text>
          </View>

          {/* Wishlist Icon + Badge */}
          {wishlist && (
            <View style={styles.rightContainer}>
              <TouchableOpacity onPress={wishlistClick}>
                <Ionicons name="heart-outline" size={24} color="black" />
                {user?._id && user?.wishlist?.length > 0 && (
                  <View style={styles.cartBadge}>
                    <Text style={styles.cartBadgeText}>
                      {user.wishlist.length}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

export default GradientHeader;

const styles = StyleSheet.create({
  headerContainer: {
    width: "100%",
    height: 110,
    paddingHorizontal: 8,
    justifyContent: "center",
  },
  safeArea: {
    width: "100%",
  },
  innerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  leftContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    textTransform: "capitalize",
  },
  rightContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 8,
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
