import { images } from "@/libs/static-assests";
import { Feather, Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Link, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import React from "react";

export default function HomeHeader() {
  return (
    <LinearGradient
      colors={["#FFCCCC", "#FFFFFF"]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.gradientBackground}
    >
      <StatusBar style="dark" translucent backgroundColor="transparent" />

      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <View style={styles.headerContainer}>
          <View style={styles.leftContainer}>
            <Link href="/(tabs)/">
              <images.LogoSVG width={120} height={120} />
            </Link>
          </View>

          <View style={styles.rightContainer}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => router.push("/notification")}
            >
              <Ionicons name="notifications-outline" size={24} color="black" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push("/profile")}>
              <Feather name="user" size={24} color="black" />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientBackground: {
    width: "100%",
  },
  safeArea: {
    width: "100%",
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: -25,
    paddingHorizontal:8
  
  },
  leftContainer: {
    width: 150,
    alignItems: "flex-start",
    marginLeft: 10,
  },
  rightContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconButton: {
    marginRight: 15,
  },
});
