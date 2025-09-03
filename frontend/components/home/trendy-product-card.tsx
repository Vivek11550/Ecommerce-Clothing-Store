import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import ProductListItemPics from "../../components/ui/product-card/product-list-item-pics";
import { constructProductLink } from "../../libs/helper";
import { HomeProductCardType } from "../../libs/types/common-types";

interface Props {
  data: HomeProductCardType;
}

export default function TrendyProductCard({ data }: Props) {
  const router = useRouter();
  const linkAdd = constructProductLink(data);

  const handlePress = () => {
    router.push(linkAdd as any);
  };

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
              backgroundColor: "rgba(90, 81, 81, 0.5)",
              paddingHorizontal: 10,
              paddingBottom: 6,
            }}
          >
            <Text style={styles.categoryText}>
              {data.l3_category_label
                ? data.l3_category_label
                : data.l2_category_label}
            </Text>

            <Text style={styles.titleText}>{data.title.slice(0, 12)} ...</Text>

            <Text style={styles.priceText}>
              &#8377; {Math.round(data.sellingPrice)}/-
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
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
    // marginTop: 4,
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
