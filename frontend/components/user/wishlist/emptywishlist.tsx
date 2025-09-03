import { images } from "@/libs/static-assests";
import { router } from "expo-router";
import React from "react";
import { Text, View, Image, StyleSheet, TouchableOpacity } from "react-native";

export default function EmptyWishlist() {
  return (
    <View style={styles.container}>
      <Image style={styles.Image} source={images.emptyWishlist} />
      <TouchableOpacity
        onPress={() => {
          router.push("/(tabs)");
        }}
        style={styles.shopbutton}
      >
        <Text style={{ color: "white" }}>continue shopping!</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  Image: {
    height: 250,
    width: 250,
  },
  container: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor:"white"
  },
  shopbutton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#e74c3c",
    marginTop: 20,
    justifyContent: "center",
  },
});
