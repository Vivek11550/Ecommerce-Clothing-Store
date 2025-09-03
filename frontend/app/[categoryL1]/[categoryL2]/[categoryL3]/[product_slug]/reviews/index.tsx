import ReviewsHeader from "@/components/cutsom-headers/reviews-header";
import StarRating from "@/components/ui/star-ratings/star-rating";
import {
  fetchReviewsDetails,
  getErrorMessage,
  showErrorToast,
} from "@/libs/helper";
import { ProductDataType, ReviewDataType } from "@/libs/types/common-types";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { useRoute } from "@react-navigation/native";
import { AxiosError } from "axios";
import { Stack } from "expo-router";
import React, { useEffect, useState } from "react";
import { FlatList, Image, StyleSheet, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

const CatL2ProductReviews = () => {
  const route = useRoute<any>();
  const dispatch = useDispatch();
  const { product_slug } = route.params;
  const productId = product_slug;
  const [product, setProduct] = useState<ProductDataType | null>(null);
  const [reviews, setReviews] = useState<ReviewDataType[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchProductDetails = async () => {
      try {
        dispatch(showLoader());
        const response = await fetchReviewsDetails(productId, controller);
        const data = response.data;
        setProduct(data.product);
        setReviews(data.reviews);
      } catch (err) {
        showErrorToast(getErrorMessage(err as AxiosError));
      } finally {
        dispatch(hideLoader());
      }
    };

    if (productId) {
      fetchProductDetails();
    }

    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [productId]);

  const insets = useSafeAreaInsets();

  if (!product?._id) {
    return null;
  }

  const picture =
    process.env.EXPO_PUBLIC_APP_BACKEND_PUBLIC_PATH +
    "/" +
    product.pictures?.[0];

  return (
    <SafeAreaView
      style={[
        { flex: 1, backgroundColor: "#fff" },
        { paddingTop: insets.top * -1 },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Stack.Screen options={{ headerShown: false }} />
        <ReviewsHeader />
        <View style={{ flex: 1, paddingBottom: 0 }}>
          <FlatList
            contentContainerStyle={{
              backgroundColor: "#fff",
            }}
            ListHeaderComponent={
              <View style={styles.container}>
                {picture ? (
                  <Image source={{ uri: picture }} style={styles.image} />
                ) : (
                  <Text>No image available</Text>
                )}

                <Text style={styles.title}>{product.title}</Text>

                {product.totalReviews ? (
                  <View
                    style={{
                      marginVertical: 8,
                      display: "flex",
                      flexDirection: "row",
                    }}
                  >
                    <StarRating rating={product.avgRating || 0} size={20} />
                    <Text style={styles.reviewsText}>
                      {` (${product.totalReviews} review)`}
                      {product.totalReviews > 1 ? "s" : ""}
                    </Text>
                  </View>
                ) : null}

                <Text style={styles.price}>
                  ₹{product.variants[0].sellingPrice.toFixed(2)}{" "}
                  <Text style={styles.mrp}>
                    ₹{product.variants[0].mrp.toFixed(2)}
                  </Text>{" "}
                  <Text style={styles.discount}>
                    {product.variants[0].discount}% OFF
                  </Text>
                </Text>

                <Text style={styles.sectionTitle}>Customer Reviews</Text>
              </View>
            }
            data={reviews.filter((review) => review.user?.active)}
            keyExtractor={(item, index) => item._id + " " + index}
            renderItem={({ item }) => (
              <View style={styles.reviewCard}>
                <Text style={styles.reviewTitle}>{item.title}</Text>
                <StarRating rating={item.rating} size={16} />
                <Text style={styles.reviewDescription}>{item.description}</Text>
                <Text style={styles.reviewerName}>
                  {item.user?.first_name} {item.user?.last_name}
                </Text>
              </View>
            )}
            ListEmptyComponent={
              <Text
                style={{ textAlign: "center", marginTop: 20, color: "gray" }}
              >
                No reviews found.
              </Text>
            }
            scrollEnabled={true}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    padding: 16,
    backgroundColor: "#fff",
  },
  image: {
    width: 350,
    height: 350,
    marginBottom: 12,
    borderRadius: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 6,
  },
  reviewsText: {
    marginLeft: 5,
    fontSize: 12,
    color: "#555",
  },
  summary: {
    fontSize: 14,
    color: "#333",
    marginBottom: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: "bold",
  },
  mrp: {
    textDecorationLine: "line-through",
    color: "#888",
  },
  discount: {
    color: "green",
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 20,
    marginBottom: 8,
  },
  reviewCard: {
    backgroundColor: "#f9f9f9",
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 12,
    borderRadius: 8,
  },
  reviewTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  reviewDescription: {
    fontSize: 14,
    color: "#444",
    marginVertical: 6,
  },
  reviewerName: {
    fontSize: 12,
    color: "#999",
    textAlign: "right",
  },
});

export default CatL2ProductReviews;
