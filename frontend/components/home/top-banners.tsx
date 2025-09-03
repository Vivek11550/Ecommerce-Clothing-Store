import React, { useEffect, useState } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";
import Carousel from "react-native-reanimated-carousel";
import {
  HomeBannerTopType,
  HomeBannerType,
} from "../../libs/types/common-types";
import HomeBanner from "./home-banner";

interface TopBannersProps {
  data: HomeBannerTopType;
}

const { width: screenWidth } = Dimensions.get("window");

const PADDING_HORIZONTAL = 16;
const SPACING_BETWEEN = 8;

const TopBanners = ({ data }: TopBannersProps) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [topBannerData, setTopBannerData] = useState<HomeBannerTopType | null>(
    null
  );

  useEffect(() => {
    if (data?._id) {
      setTopBannerData(data);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [data]);

  if (!topBannerData?._id) return null;

  const carouselBanners: HomeBannerType[] = [];
  if (topBannerData.A1) carouselBanners.push(topBannerData.A1);
  // if (topBannerData.B1) carouselBanners.push(topBannerData.B1);
  if (topBannerData.C1) carouselBanners.push(topBannerData.C1);
  if (topBannerData.B2) carouselBanners.push(topBannerData.B2);
  if (topBannerData.B3) carouselBanners.push(topBannerData.B3);

  const contentWidth = screenWidth - PADDING_HORIZONTAL * 2;
  const largeHeight = screenWidth * 2;
  const smallHeight = screenWidth * 0.9;
  const halfWidth = (contentWidth - SPACING_BETWEEN) / 2;

  return (
    <View style={{ padding: 10 }}>
      {carouselBanners.length > 0 && (
        <View
          style={[
            styles.carouselWrapper,
            { width: screenWidth - 20, height: 260 },
          ]}
        >
          <Carousel
            loop
            autoPlay
            pagingEnabled
            width={screenWidth}
            scrollAnimationDuration={2500}
            data={carouselBanners}
            renderItem={({ item }) => <HomeBanner data={item} />}
          />
        </View>
      )}

      {/* Half-width Banner Row */}
      {(topBannerData.B2 || topBannerData.B3) && (
        <View
          style={[
            styles.carouselWrapper,
            { width: screenWidth - 20, height: 260 },
          ]}
        >
          {topBannerData.B2 && <HomeBanner data={topBannerData.B1} />}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  carouselWrapper: {
    padding: 0,
    width: "100%",
    marginBottom: 16,
    overflow: "hidden",
    borderRadius: 20,
  },
});

export default TopBanners;
