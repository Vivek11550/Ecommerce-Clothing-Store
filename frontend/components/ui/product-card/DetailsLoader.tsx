import CustomHeaderproduct from "@/components/cutsom-headers/product-detail-header";
import { Stack } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

const { width: screenWidth } = Dimensions.get("window");

const SKELETON_COLOR = "#e0e0e0";
const BORDER_RADIUS = 8;

export default function DetailsLoading({ show = true }: { show?: boolean }) {
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (show) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 0.5,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
    }
  }, [show, pulseAnim]);

  if (!show) return null;

  const animatedStyle = {
    opacity: pulseAnim,
  };

  return (
    <ScrollView>
      <Stack.Screen options={{ headerShown: false }} />
      <CustomHeaderproduct />
      <Animated.View style={[styles.container, animatedStyle]}>
        {/* Image Slider */}
        <View style={styles.imageSlider} />

        {/* Title */}
        <View style={styles.textLineLarge} />

        {/* Summary */}
        <View style={styles.textLineMedium} />

        {/* Star Rating */}
        <View style={styles.ratingBar} />

        {/* Price */}
        <View style={styles.priceBar} />

        {/* Size & Color */}
        <View style={styles.label} />
        <View style={styles.optionRow} />

        <View style={styles.label} />
        <View style={styles.optionRow} />

        {/* Cart Button */}
        <View style={styles.cartButton} />

        {/* Accordion placeholders */}
        <View style={styles.accordionBlock} />
        <View style={styles.accordionBlock} />
        <View style={styles.accordionBlock} />
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#fff",
    flex: 1,
  },

  imageSlider: {
    width: screenWidth - 32,
    height: screenWidth * 1.1,
    backgroundColor: SKELETON_COLOR,
    borderRadius: BORDER_RADIUS,
    alignSelf: "center",
    marginBottom: 20,
  },

  textLineLarge: {
    height: 24,
    width: "70%",
    backgroundColor: SKELETON_COLOR,
    borderRadius: BORDER_RADIUS,
    marginBottom: 10,
  },
  textLineMedium: {
    height: 16,
    width: "50%",
    backgroundColor: SKELETON_COLOR,
    borderRadius: BORDER_RADIUS,
    marginBottom: 12,
  },

  ratingBar: {
    height: 16,
    width: "40%",
    backgroundColor: SKELETON_COLOR,
    borderRadius: BORDER_RADIUS,
    marginBottom: 20,
  },

  priceBar: {
    height: 26,
    width: "60%",
    backgroundColor: SKELETON_COLOR,
    borderRadius: BORDER_RADIUS,
    marginBottom: 24,
  },

  label: {
    height: 16,
    width: "30%",
    backgroundColor: SKELETON_COLOR,
    borderRadius: BORDER_RADIUS,
    marginBottom: 10,
  },

  optionRow: {
    height: 40,
    width: "100%",
    backgroundColor: SKELETON_COLOR,
    borderRadius: BORDER_RADIUS,
    marginBottom: 24,
  },

  cartButton: {
    height: 48,
    width: "100%",
    backgroundColor: SKELETON_COLOR,
    borderRadius: BORDER_RADIUS,
    marginBottom: 30,
  },

  accordionBlock: {
    height: 80,
    width: "100%",
    backgroundColor: SKELETON_COLOR,
    borderRadius: BORDER_RADIUS,
    marginBottom: 16,
  },
});
