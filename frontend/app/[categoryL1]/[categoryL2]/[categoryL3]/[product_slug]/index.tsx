import CustomHeaderproduct from "@/components/cutsom-headers/product-detail-header";
import DetailsLoading from "@/components/ui/product-card/DetailsLoader";
import ProductPictureSlider from "@/components/ui/product-card/Product-picture-slider";
import Productcontrols from "@/components/ui/product-card/ProductControls";
import ProductDescription from "@/components/ui/product-card/ProductDescription";
import StarRating from "@/components/ui/star-ratings/star-rating";
import { APP_BASE_PATH } from "@/libs/apis/api-path";
import { getProductDetails } from "@/libs/apis/api-public";
import { avgRating } from "@/libs/helper";
import Feather from '@expo/vector-icons/Feather';
import type {
  ProductDataType,
  ReviewDataType,
} from "@/libs/types/common-types";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const { width: screenWidth } = Dimensions.get("window");
import { Share } from "react-native";

export default function CategoryL2ProductDetailsPage() {
  const router = useRouter();
  const { product_slug } = useLocalSearchParams<{ product_slug: string }>();
  const productId = product_slug;
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState<ProductDataType | null>(null);
  const [reviews, setReviews] = useState<ReviewDataType[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      try {
        const res = await getProductDetails(productId, controller);
        const json = await res.json();
        setProduct(json.data.product);
        setReviews(json.data.reviews);
      } catch (err) {
        console.error("Error fetching product:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
    return () => controller.abort();
  }, [productId]);

  if (loading) return <DetailsLoading />;
  if (!product) {
    router.push("/404");
    return;
  }

  const pictures = product.pictures.map(
    (pic: any) => `${APP_BASE_PATH}/${pic}`
  );

  const onShare = async (product: ProductDataType) => {
    try {
      const pathParts = [
        product.l1_category?.slug,
        product.l2_category?.slug,
        product.l3_category?.slug,
      ];
      const categoryPath = pathParts.filter(Boolean).join("/");
      const url = `https://trendythreads.co.in/${categoryPath}/${product.slug}/${product._id}`;
      console.log(url);
      await Share.share({
        message: `Check out this product: ${product.title}\n${url}`,
        url: url,
      });
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <CustomHeaderproduct />
      <ScrollView style={styles.container}>
        <View style={styles.sliderContainer}>
          <ProductPictureSlider pictures={pictures} />
        </View>

        <View style={styles.contentWrapper}>
          <View  style={styles.share} >
<Text style={styles.title}>{product.title}</Text>
        <TouchableOpacity style={{alignItems:"center"}}  onPress={() => onShare(product)}>
<Feather name="share-2" size={28} color="black" />
<Text style={{marginRight:2}}>share </Text>
        </TouchableOpacity>
          </View>
          
          <Text style={styles.summary}>{product.summary}</Text>

          <View style={styles.ratingContainer}>
            <StarRating
              rating={avgRating(reviews)}
              totalRating={reviews.length}
            />
          </View>

          <Productcontrols product={product} />

          <ProductDescription reviews={reviews} product={product} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#fff",
    marginBottom: 60,
  },
  sliderContainer: {
    width: screenWidth,
    height: screenWidth,
    backgroundColor: "#f9f9f9",
    borderBottomWidth: 1,
    borderColor: "#e0e0e0",
  },
  contentWrapper: {
    padding: 16,
    marginTop: "28%",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#222",
    marginBottom: 8,
  },
  summary: {
    fontSize: 18,
    color: "#666",
    marginBottom: 12,
  },
  ratingContainer: {
    marginBottom: 16,
  },
  reviewButtonWrapper: {
    marginTop: 20,
    alignSelf: "center",
    width: "60%",
  },
  share:{
    flexDirection:"row",
    justifyContent:"space-between",
    alignItems:"center",
    flexWrap:"wrap"
    
  }
});
