import { APP_BASE_PATH } from "@/libs/apis/api-path";
import { Link, RelativePathString } from "expo-router";
import React from "react";
import {
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { HomeBannerType } from "../../libs/types/common-types";

interface HomeBannerProps {
  data: HomeBannerType;
  size?: "small" | "large";
  posititon?: string;
  style?: any;
}

const { width: screenWidth } = Dimensions.get("window");

const HomeBanner = ({ data, posititon = "top", style }: HomeBannerProps) => {
  const imageURI =
    typeof data.picture === "string" && data.picture
      ? `${APP_BASE_PATH}/${data.picture.replace(/\\/g, "/")}`
      : undefined;

  const isValidPath = typeof data.link.address === "string";

  return (
    <Link
      href={
        (isValidPath
          ? data.link.address.replace("https://trendythreads.co.in", "")
          : "/") as RelativePathString
      }
      asChild
      accessibilityLabel={`Banner to ${data.link.label || "content"}`}
    >
      <TouchableOpacity activeOpacity={0.9}>
        {imageURI && (
          <View style={styles.container}>
            <Image
              source={{ uri: imageURI }}
              style={posititon === "top" ? styles.topImage : styles.midleImage}
              resizeMode="cover"
            />
          </View>
        )}

        <View style={styles.content}>
          {data.small && (
            <Text
              style={[
                styles.smallText,
                { color: data.smallColor || "#E0E0E0" },
              ]}
              numberOfLines={1}
            >
              {data.small.toUpperCase()}
            </Text>
          )}
          {data.large && (
            <Text
              style={[
                styles.largeText,
                { color: data.largeColor || "#FFFFFF" },
              ]}
              numberOfLines={2}
            >
              {data.large}
            </Text>
          )}
          <View style={styles.callToActionWrapper}>
            <Text
              style={[styles.linkText, { color: data.link.color || "#FFFFFF" }]}
            >
              {data.link.label}
            </Text>
            <Text
              style={[
                styles.arrowIcon,
                { color: data.link.color || "#FFFFFF" },
              ]}
            >
              {" >"}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Link>
  );
};

const styles = StyleSheet.create({
  container: {
    width: screenWidth,
    height: 260,
    overflow: "hidden",
    position: "relative",
  },
  topImage: {
    width: screenWidth,
    height: undefined,
    aspectRatio: 1,
    position: "absolute",
    top: 0,
    borderRadius: 20,
  },
  midleImage: {
    height: 250,
    width: screenWidth * 1.5,
    position: "absolute",
    right: 0,
  },
  content: {
    paddingVertical: 98,
    paddingBottom: 16,
    paddingHorizontal: 5,
    zIndex: 1,
    position: "absolute",
    bottom: 20,
    left: 10,
  },
  smallText: {
    fontSize: 11,
    fontWeight: "500",
    marginBottom: 4,

    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  largeText: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 20,
    marginBottom: 8,

   
  },
  callToActionWrapper: {
    flexDirection: "row",
    alignItems: "center",
  },
  linkText: {
    fontSize: 10,
    fontWeight: "500",
    textDecorationLine: "underline",
  },
  arrowIcon: {
    fontSize: 13,
    fontWeight: "600",
    marginLeft: 4,
  },
});

export default HomeBanner;
