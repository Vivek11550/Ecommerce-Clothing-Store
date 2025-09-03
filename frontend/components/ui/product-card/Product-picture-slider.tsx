import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Dimensions,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import Carousel from "react-native-reanimated-carousel";

const { width: screenWidth } = Dimensions.get("window");
const imageWidth = screenWidth - 30;

interface Props {
  pictures: string[];
}

export default function ProductPictureSlider({ pictures }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Carousel
        loop
        autoPlay={pictures.length > 1}
        width={imageWidth}
        height={imageWidth * 1.3}
        data={pictures}
        scrollAnimationDuration={2000}
        onProgressChange={(offsetProgress) => {
          const index = Math.round(offsetProgress);
          if (index !== activeIndex) {
            setActiveIndex(index);
          }
        }}
        renderItem={({ item }) => (
          <TouchableOpacity activeOpacity={0.95} style={styles.slide}>
            <Image
              source={{ uri: item }}
              style={styles.image}
              resizeMode="cover"
            />
          </TouchableOpacity>
        )}
      />

      {pictures.length > 1 && (
        <View style={styles.dots}>
          {pictures.map((_, i) => (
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
    marginVertical: 20,
    marginHorizontal: 20,
  },
  slide: {
    width: "100%",
    height: "120%",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 5,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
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
