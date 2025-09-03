import { useRouter } from "expo-router";
import React from "react";
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ProductCardType } from "../../../libs/types/common-types";
import SmallStarRating from "../star-ratings/small-star-rating";
import ProductListItemPics from "./product-list-item-pics";

const screenWidth = Dimensions.get("window").width;

interface ProductCardProps {
  data: ProductCardType;
  link: string;
}

export default function ProductCard({ data, link }: ProductCardProps) {
  
  const router = useRouter();

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={() => router.push(link as any)}
      accessibilityRole="button"
    >
      <ProductListItemPics pics={data.pictures} link={link} />

      <Text style={styles.title} numberOfLines={2}>
        {data.title}
      </Text>

      <View style={styles.priceRow}>
        <Text style={styles.price}>₹ {Math.round(data.sellingPrice)}/-</Text>
        {data?.mrp && data?.discount && (
          <>
            <Text style={styles.mrp}>₹ {Math.round(data.mrp)}/-</Text>
            <Text style={styles.discount}>({data.discount}% OFF)</Text>
          </>
        )}
      </View>

      {data.avgRating !== undefined && (
        <View style={{ marginTop: 6 }}>
          <SmallStarRating
            rating={Math.round(data.avgRating)}
            size={12}
            style={{ gap: 3 }}
          />
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: screenWidth * 0.45,
    backgroundColor: "#fff",
    borderRadius: 0,
    padding: 10,
    marginRight: 12,
    marginBottom: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: "#222",
    marginTop: 8,
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  price: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#000",
  },
  mrp: {
    fontSize: 12,
    color: "#888",
    textDecorationLine: "line-through",
  },
  discount: {
    fontSize: 12,
    color: "#de3047",
  },
});
