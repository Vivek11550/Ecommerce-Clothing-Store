import React, { useEffect, useState } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";
import { HomeBannerMiddleType } from "../../libs/types/common-types";
import HomeBanner from "./home-banner";

interface MiddleBannersProps {
  data: HomeBannerMiddleType;
}
const { width: screenWidth } = Dimensions.get("window");

const MiddleBanners = ({ data }: MiddleBannersProps) => {
  const [middleBannerData, setMiddleBannerData] =
    useState<HomeBannerMiddleType | null>(null);
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    if (data?._id) {
      setMiddleBannerData(data);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [data, fadeAnim]);

  if (!middleBannerData?._id) {
    return null;
  }

  return (
    <View style={{ padding: 10 }}>
      <View
        style={[styles.container, { width: screenWidth - 20, height: 240 }]}
      >
        {middleBannerData?.D1 && (
          <HomeBanner data={middleBannerData.D1} posititon="middle" />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 0,
    width: "100%",
    marginBottom: 16,
    overflow: "hidden",
    borderRadius: 20,
  },
});

export default MiddleBanners;
