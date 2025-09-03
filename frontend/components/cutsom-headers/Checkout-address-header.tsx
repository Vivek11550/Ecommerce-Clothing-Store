import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function CheckoutAddressHeader() {
  return (
    <LinearGradient
      colors={["#FFCCCC", "#FFFFFF"]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.headerContainer}
    >
      <View style={styles.leftContainer}>
        <TouchableOpacity
          onPress={() => router.replace("/(tabs)/cart")}
          style={styles.backButton}
        >
          <ArrowLeft color="black" />
        </TouchableOpacity>
        <Text style={styles.title}>Select Address</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    width: "100%",
    height: 110,
    paddingTop: 50,
    paddingHorizontal: 5,
    justifyContent: "center",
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
});
