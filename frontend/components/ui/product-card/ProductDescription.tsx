import { useRouter } from "expo-router";
import { ChevronDown, ChevronRight } from "lucide-react-native";
import React, { useState } from "react";
import {
  LayoutAnimation,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import Collapsible from "react-native-collapsible";
import RenderHtml from "react-native-render-html";

import { constructProductLink } from "@/libs/helper";
import { RelativePathString } from "expo-router";
import { PRODUCT_DETAILS_REVIEW_COUNT } from "../../../libs/constants";
import type {
  ProductCardType,
  ProductDataType,
  ReviewDataType,
} from "../../../libs/types/common-types";
import StarRating from "../../ui/star-ratings/star-rating";

export default function ProductDescription({
  product,
  reviews,
}: {
  product: ProductDataType;
  reviews: ReviewDataType[];
}) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [openSections, setOpenSections] = useState({
    detail: false,
    description: false,
    reviews: false,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const activeReviews = reviews?.filter((r) => r.user?.active) || [];
  const maxReviewsShown = activeReviews.slice(0, 2);

  const updateProduct: ProductCardType = {
    id: product._id,
    pictures: product.pictures,
    sellingPrice: 0,
    title: product.title,
    slug: product.slug,
    l1_category: product.l1_category.slug,
    l2_category: product.l2_category?.slug,
    l3_category: product?.l3_category?.slug || undefined,
  };
  const url = constructProductLink(updateProduct);

  // console.log("`${url}/reviews`", `${url}/reviews`);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => toggleSection("detail")}
        style={styles.accordionHeader}
      >
        <Text style={styles.headerText}>Product Detail</Text>
        {openSections.detail ? (
          <ChevronDown size={18} color="#333" />
        ) : (
          <ChevronRight size={18} color="#333" />
        )}
      </TouchableOpacity>
      <Collapsible collapsed={!openSections.detail}>
        <View style={styles.accordionContent}>
          {product.details ? (
            <RenderHtml
              contentWidth={width}
              source={{ html: product.details }}
            />
          ) : (
            <Text>No product detail available.</Text>
          )}
        </View>
      </Collapsible>

      <TouchableOpacity
        onPress={() => toggleSection("description")}
        style={styles.accordionHeader}
      >
        <Text style={styles.headerText}>Product Description</Text>
        {openSections.description ? (
          <ChevronDown size={18} color="#333" />
        ) : (
          <ChevronRight size={18} color="#333" />
        )}
      </TouchableOpacity>
      <Collapsible collapsed={!openSections.description}>
        <View style={styles.accordionContent}>
          {product.description ? (
            <RenderHtml
              contentWidth={width}
              source={{ html: product.description }}
            />
          ) : (
            <Text>No product description available.</Text>
          )}
        </View>
      </Collapsible>

      {/* Reviews */}
      <TouchableOpacity
        onPress={() => toggleSection("reviews")}
        style={styles.accordionHeader}
      >
        <View style={styles.reviewsHeaderRow}>
          <Text style={styles.headerText}>Reviews</Text>
          {openSections.reviews ? (
            <ChevronDown size={18} color="#333" />
          ) : (
            <ChevronRight size={18} color="#333" />
          )}
        </View>
      </TouchableOpacity>
      <Collapsible collapsed={!openSections.reviews}>
        <View style={styles.accordionContent}>
          {maxReviewsShown.length ? (
            maxReviewsShown.map((review, i) => (
              <View key={`${review._id}-${i}`} style={styles.reviewCard}>
                <StarRating rating={review.rating} />
                <Text style={styles.reviewDescription}>
                  {review.description}
                </Text>
                <Text style={styles.reviewerName}>
                  {review.user?.first_name} {review.user?.last_name}
                </Text>
              </View>
            ))
          ) : (
            <Text>No reviews yet.</Text>
          )}

          {activeReviews.length >= PRODUCT_DETAILS_REVIEW_COUNT && (
            <TouchableOpacity
              onPress={() =>
                router.push(`${url}/reviews` as RelativePathString)
              }
              style={{ marginTop: 10 }}
            >
              <Text style={styles.viewAllText}>View all reviews →</Text>
            </TouchableOpacity>
          )}
        </View>
      </Collapsible>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    marginTop: 16,
  },
  accordionHeader: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  accordionContent: {
    paddingVertical: 10,
  },
  reviewsHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flex: 1,
  },
  viewAllText: {
    color: "#de3047",
    fontWeight: "600",
  },
  reviewCard: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  reviewDescription: {
    fontSize: 14,
    color: "#444",
    marginTop: 6,
  },
  reviewerName: {
    fontSize: 12,
    color: "#888",
    marginTop: 4,
  },
});
