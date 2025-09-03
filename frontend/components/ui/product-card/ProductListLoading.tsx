import React from "react";
import {
  Animated,
  Dimensions,
  Easing,
  FlatList,
  StyleSheet,
  View,
} from "react-native";

const { width } = Dimensions.get("window");
const ITEM_WIDTH = width / 2 - 24;
const ITEM_HEIGHT = 300;

const SkeletonBox = ({ style }: { style: any }) => {
  const opacity = React.useRef(new Animated.Value(0.3)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
      ])
    ).start();
  }, []);

  return <Animated.View style={[style, styles.skeletonBox, { opacity }]} />;
};

const ProductListLoading = ({ count = 10 }: { count?: number }) => {
  return (
    <FlatList
      data={Array.from({ length: count })}
      keyExtractor={(_, index) => index.toString()}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.container}
      renderItem={() => (
        <View style={styles.card}>
          <SkeletonBox style={styles.image} />
          <SkeletonBox style={styles.textShort} />
          <SkeletonBox style={styles.textLong} />
        </View>
      )}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 12,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 16,
  },
  card: {
    width: ITEM_WIDTH,
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 10,
    elevation: 2,
  },
  skeletonBox: {
    backgroundColor: "#e0e0e0",
    borderRadius: 6,
  },
  image: {
    width: "100%",
    height: ITEM_HEIGHT,
    marginBottom: 10,
  },
  textShort: {
    width: "60%",
    height: 14,
    marginBottom: 6,
  },
  textLong: {
    width: "80%",
    height: 14,
  },
});

export default ProductListLoading;
