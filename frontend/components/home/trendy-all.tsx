import React from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import { HomeProductCardType } from "../../libs/types/common-types";
import TrendyProductCard from "./trendy-product-card";

const screenWidth = Dimensions.get("window").width;

export default function TrendyAll({ data }: { data: HomeProductCardType[] }) {
  const rows = [];
  for (let i = 0; i < data.length; i += 2) {
    rows.push(data.slice(i, i + 2));
  }

  return (
    <View style={styles.container}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((item) => (
            <View key={item.id} style={styles.cardWrapper}>
              <TrendyProductCard data={item} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 8, flex: 1 },
  row: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 8,
  },
  cardWrapper: {
    flex: 1,
    maxWidth: "42%",
  },
});
