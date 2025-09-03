import { getTrendyProducts } from "@/libs/apis/api-public";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { getTrendyProductCardData } from "../../libs/helper";
import {
  HomeProductCardType,
  TrendyProductDataType,
  TrendyProductsHttpResponseDataType,
} from "../../libs/types/common-types";
import TrendyAll from "./trendy-all";

export default function TrendyProducts() {
  const [activeTab, setActiveTab] = useState("newArrivals");

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    newArrivals: HomeProductCardType[];
    bestSellers: HomeProductCardType[];
    topRated: HomeProductCardType[];
  }>({
    newArrivals: [],
    bestSellers: [],
    topRated: [],
  });

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case "newArrivals":
        return <TrendyAll data={data.newArrivals.slice(0, 6)} />;
      case "bestSellers":
        return <TrendyAll data={data.bestSellers.slice(0, 6)} />;
      case "topRated":
        return <TrendyAll data={data.topRated.slice(0, 6)} />;
      default:
        return null;
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await getTrendyProducts();
        const json: TrendyProductsHttpResponseDataType = await res.json();

        const newArrivals =
          json.data?.newArrivals?.map((item: TrendyProductDataType) =>
            getTrendyProductCardData(item)
          ) || [];

        const bestSellers =
          json.data?.bestSellers?.map((item: TrendyProductDataType) =>
            getTrendyProductCardData(item)
          ) || [];

        const topRated =
          json.data?.topRated?.map((item: TrendyProductDataType) =>
            getTrendyProductCardData(item)
          ) || [];

        setData({ newArrivals, bestSellers, topRated });
      } catch (err) {
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#de3047" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, minHeight: "70%" }}>
      <View style={styles.container}>
        <Text style={styles.heading}>
          OUR TRENDY <Text style={styles.bold}>PRODUCTS</Text>
        </Text>

        <View style={styles.tabBar}>
          {[
            { key: "newArrivals", title: "New Arrival" },
            { key: "bestSellers", title: "Best Seller" },
            { key: "topRated", title: "Top Rating" },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabStyle]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text
                style={[
                  styles.label,
                  activeTab === tab.key && styles.focusedLabel,
                ]}
              >
                {tab.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView>{renderActiveTabContent()}</ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  heading: {
    textAlign: "center",
    marginVertical: 16,
    fontSize: 20,
    color: "#222",
  },
  bold: {
    fontWeight: "bold",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#f4eded",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 1.5,
    paddingVertical: 8,
    paddingHorizontal: 4,
    justifyContent: "space-around",
    marginBottom: 10,
  },
  tabStyle: {
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  indicator: {
    backgroundColor: "white",
    height: 3,
    width: "100%",
    marginTop: 4,
    borderRadius: 2,
  },
  label: {
    fontSize: 12,
    color: "#00000",
    textTransform: "uppercase",
    paddingVertical: 6,
  },
  focusedLabel: {
    fontWeight: "bold",
    color: "#D6061B",
  },
});
