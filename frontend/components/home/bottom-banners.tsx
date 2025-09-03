import React, { useEffect, useState } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";
import Carousel from "react-native-reanimated-carousel";
import {
  HomeBannerBottomType,
  HomeBannerType,
} from "../../libs/types/common-types";
import HomeBanner from "./home-banner";

interface BottomBannersProps {
  data: HomeBannerBottomType;
}

const { width: screenWidth } = Dimensions.get("window");
const PADDING_HORIZONTAL = 16;
const PADDING_TOP_BOTTOM = 16;
const BANNER_HEIGHT = screenWidth * 0.42;

const BottomBanners = ({ data }: BottomBannersProps) => {
  const [bottomBannerData, setBottomBannerData] =
    useState<HomeBannerBottomType | null>(null);
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    if (data?._id) {
      setBottomBannerData(data);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [data, fadeAnim]);

  if (!bottomBannerData?._id) {
    return null;
  }

  const carouselBanners: HomeBannerType[] = [];
  if (bottomBannerData?.E1) carouselBanners.push(bottomBannerData.E1);
  if (bottomBannerData?.F1) carouselBanners.push(bottomBannerData.F1);

 

  const contentWidth = screenWidth - PADDING_HORIZONTAL * 2;

  return (
    <View
      style={[
        styles.container,
        {
          // opacity: fadeAnim,
          padding: 10,
        },
      ]}
    >
      {carouselBanners.length > 0 && (
        <View
          style={[
            styles.carouselWrapper,
            { width: screenWidth - 20, height: 260 },
          ]}
        >
          <Carousel
            loop
            autoPlay={true}
            width={screenWidth}
            data={carouselBanners}
            scrollAnimationDuration={2500}
            renderItem={({ item }) => <HomeBanner data={item} />}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // borderRadius: 12,
    // overflow: "hidden",
    // paddingBottom: 16,
    padding: 10,
  },
  carouselWrapper: {
    padding: 0,
    width: "100%",
    marginBottom: 16,
    overflow: "hidden",
    borderRadius: 20,
  },
});

export default BottomBanners;
