import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import Carousel from "react-native-reanimated-carousel";

const { width: screenWidth } = Dimensions.get("window");

interface Props {
  pics: string[];
  link: string;
  dot?: boolean;
}

export default function ProductListItemPics({ pics, link, dot = true }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Carousel
        loop
        // autoPlay={pics.length > 1}
        width={screenWidth * 0.4}
        height={screenWidth * 0.5}
        data={pics}
        scrollAnimationDuration={2000}
        onSnapToItem={(index) => setActiveIndex(index)}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => router.push(link as any)}
            style={styles.slide}
          >
            <Image
              source={{ uri: item }}
              style={styles.image}
              resizeMode="cover"
            />
          </TouchableOpacity>
        )}
      />

      {dot && pics.length > 1 && (
        <View style={styles.dots}>
          {pics.map((_, i) => (
            <View
              key={`dot_${i}`}
              style={[styles.dot, activeIndex === i && styles.dotSelected]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    width: "100%",
  },
  slide: {
    borderRadius: 5,
    overflow: "hidden",
    width: "100%",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 8,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ccc",
  },
  dotSelected: {
    backgroundColor: "#de3047",
  },
});
