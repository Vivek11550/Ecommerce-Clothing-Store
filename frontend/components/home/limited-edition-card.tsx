import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import ProductListItemPics from "../../components/ui/product-card/product-list-item-pics";
import { constructProductLink } from "../../libs/helper";
import { ProductCardType } from "../../libs/types/common-types";

interface Props {
  data: ProductCardType;
}

export default function LimitedEditionCard({ data }: Props) {
  const router = useRouter();
  const linkAdd = constructProductLink(data);

  const handlePress = () => {
    router.push(linkAdd as any);
  };


  console.log("data.pictures", data.pictures)

  return (
    <TouchableOpacity
      style={styles.cardContainer}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <View style={{ position: "relative" }}>
        <ProductListItemPics pics={data.pictures} link={linkAdd} dot={false} />

        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
          }}
        >
          <View
            style={{
              backgroundColor: "rgba(90, 81, 81, 0.2)",
              paddingHorizontal: 10,
              paddingBottom: 6,
            }}
          >
            <ProductListItemPics
              pics={data.pictures}
              link={constructProductLink(data)}
            />
            <Text style={styles.category}>{data.l1_category}</Text>
            <Text style={styles.title}>{data.title}</Text>
            <Text style={styles.price}>
              ₹ {Math.round(data.sellingPrice)}/-
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
    category: {
    fontSize: 13,
    color: "#888",
    marginTop: 8,
  },
  title: {
    fontSize: 12,
    fontWeight: "600",
    marginVertical: 4,
    color: "#222",
    textAlign: "center",
  },
  price: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#000",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  cardContainer: {
    width: "100%",
    borderRadius: 4,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  categoryText: {
    fontSize: 10,
    color: "#fff",
    marginTop: 8,
  },
  titleText: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 4,
    color: "#fff",
  },
  priceText: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 4,
    color: "pink",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  rating: {
    marginRight: 4,
  },
  reviewText: {
    fontSize: 12,
    color: "#444",
  },
});
