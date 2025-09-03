import { getAccessories } from "@/libs/apis/api-public";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useDispatch } from "react-redux";
import ProductListItemPics from "../../components/ui/product-card/product-list-item-pics";
import SmallStarRating from "../../components/ui/star-ratings/small-star-rating";
import {
  constructProductLink,
  getProductCardData,
  showErrorToast,
} from "../../libs/helper";
import {
  ProductCardType,
  ProductDataType,
} from "../../libs/types/common-types";

export default function LimitedEdition() {
  const dispatch = useDispatch();
  const [products, setProducts] = useState<ProductCardType[]>([]);

  useEffect(() => {
    const fetchAccessories = async () => {
      try {
        dispatch(showLoader());
        const response = await getAccessories();
        const data: { data: ProductDataType[] } = await response.json();
        const updated = data.data.map((item) => getProductCardData(item));
        setProducts(updated);
      } catch (err: unknown) {
        showErrorToast("Failed to load limited edition products.");
      } finally {
        dispatch(hideLoader());
      }
    };

    fetchAccessories();
  }, []);

  if (!products.length) {
    return null;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>
        OUR TRENDY <Text style={styles.bold}>ACCESSORIES</Text>
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.horizontalCards}>
          {products.map((item) => (
            <View key={item.id} style={styles.card}>
              <ProductListItemPics
                pics={item.pictures}
                link={constructProductLink(item)}
              />
              <Text style={styles.category}>{item.l1_category}</Text>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.price}>
                ₹ {Math.round(item.sellingPrice)}/-
              </Text>
              <SmallStarRating rating={Math.round(item.avgRating || 0)} />
            </View>
          ))}
        </View>
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    backgroundColor: "#fff",
  },
  heading: {
    fontSize: 20,
    textAlign: "center",
    marginBottom: 16,
    color: "#333",
  },
  bold: {
    fontWeight: "bold",
  },
  horizontalCards: {
    flexDirection: "row",
    paddingLeft: 16,
    gap: 16,
  },
  card: {
  width: 170,
  backgroundColor: "#ffffff", 
  borderRadius: 8,
  padding: 10,
  marginBottom: 16,
  alignItems: "center",
  // iOS shadow
  shadowColor: "#000",
  shadowOffset: {
    width: 0,
    height: 2,
  },
  shadowOpacity: 0.1,
  shadowRadius: 4,
  // Android shadow
  elevation: 4,
},

  category: {
    fontSize: 13,
    color: "#888",
    marginTop: 8,
  },
  title: {
    fontSize: 14,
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
  errorText: {
    fontSize: 16,
    color: "red",
  },
});
