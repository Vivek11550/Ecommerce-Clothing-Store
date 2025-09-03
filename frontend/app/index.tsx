import CustomButton from "@/components/ui/CustomButton";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import {
  Dimensions,
  ImageBackground,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { images } from "../libs/static-assests";
const { width, height } = Dimensions.get("window");

const Getstarted = () => {
  return (
    <ImageBackground
      source={images.getStarted}
      style={styles.background}
      resizeMode="cover"
    >
      <StatusBar style="dark" />
      <View style={styles.overlay}>
        <Text style={styles.text}>Welcome To </Text>
        <Text style={styles.text}>TrendyThreads</Text>
        <Text style={styles.overlaysubtext}>by Riya</Text>
        <CustomButton
          title="Get Started"
          onPress={() => {
            router.replace("/(tabs)");
          }}
          style={styles.customButton}
        />
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  overlay: {
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    paddingBottom: height * 0.2,
    alignItems: "center",
    justifyContent: "flex-end",
    width: width,
    height: height * 1.1,
  },

  text: {
    color: "white",
    fontSize: 40,
    fontWeight: "bold",
  },
  overlaysubtext: {
    color: "white",
    fontSize: 14,
    padding: 12,
  },
  customButton: {
    backgroundColor: "#F83758",
    fontWeight: "bold",
    color: "white",
    paddingHorizontal: 70,
  },
});
export default Getstarted;
