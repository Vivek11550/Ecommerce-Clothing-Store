import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import {
  getCartProducts,
  getWishlistProducts,
  removeProductFromWishList,
} from "@/libs/apis/api-user";
import {
  constructProductLink,
  getErrorMessage,
  getProductCardData,
  showErrorToast,
  showSuccessToast,
} from "@/libs/helper";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { updateUser } from "@/redux/userSlice";
import {
  WishlistProductCardType,
  ProductDataType,
  CartProductsDataType,
} from "@/libs/types/common-types";
import ProductCard from "@/components/ui/product-card/product-list-item";
import Emptywishlist from "@/components/user/wishlist/emptywishlist";
import ProductVariants from "@/components/user/wishlist/product-variants";
import { Modal } from "react-native";
import { AntDesign } from "@expo/vector-icons";
import { UserInSessionTypes } from "@/libs/types/user-types";

export default function WishListProductPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const user = useSelector((state: RootState) => state.user);
  const [products, setProducts] = useState<WishlistProductCardType[]>([]);
  const [cartProductIds, setCartProductIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [variantModalVisible, setVariantModalVisible] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState<UserInSessionTypes>();
  const [selectedProduct, setSelectedProduct] =
    useState<WishlistProductCardType | null>(null);

  useEffect(() => {
    if (user._id) {
      setLoggedInUser(user);
    }
  }, [user]);

  useEffect(() => {
    const fetchProducts = async () => {
      if (!loggedInUser?._id) return;
      dispatch(showLoader());
      try {
        const [cartRes, wishlistRes] = await Promise.all([
          getCartProducts(loggedInUser._id),
          getWishlistProducts(loggedInUser._id),
        ]);

        const productIds = new Set<string>(
          cartRes.data.data.map((item: CartProductsDataType) => item.productId)
        );
        setCartProductIds(productIds);

        const fetchedProducts = wishlistRes.data.data.map(
          (item: ProductDataType) => {
            const productData = getProductCardData(item);
            return {
              ...productData,
              variants: item.variants,
              isInCart: productIds.has(item._id),
            };
          }
        );

        setProducts(fetchedProducts);
        dispatch(
          updateUser({
            wishlist: fetchedProducts.map((p: { id: any }) => p.id),
            isPassword: false,
            _id: "",
            first_name: "",
            last_name: "",
            email: "",
            role: "",
            addresses: [],
            phone: "",
            cart: undefined,
          })
        );
      } catch (error) {
        showErrorToast(getErrorMessage(error as any));
      } finally {
        dispatch(hideLoader());
        setLoading(false);
      }
    };

    fetchProducts();
  }, [dispatch, loggedInUser?._id]);

  const handleRemove = (productId: string) => {
    Alert.alert(
      "Remove from Wishlist",
      "Are you sure you want to remove this product?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await removeProductFromWishList(productId);
              const updatedList = products.filter((p) => p.id !== productId);
              setProducts(updatedList);
              dispatch(
                updateUser({
                  wishlist: updatedList.map((p) => p.id),
                  isPassword: false,
                  _id: "",
                  first_name: "",
                  last_name: "",
                  email: "",
                  role: "",
                  addresses: [],
                  phone: "",
                  cart: undefined,
                })
              );
              showSuccessToast("Product removed from wishlist");
            } catch (e) {
              showErrorToast(getErrorMessage(e as any));
            }
          },
        },
      ]
    );
  };

  const handleAddToCart = (product: WishlistProductCardType) => {
    setSelectedProduct(product);
    setVariantModalVisible(true);
  };

  const renderItem = ({ item }: { item: WishlistProductCardType }) => (
    <View style={styles.productCardContainer}>
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => handleRemove(item.id)}
      >
        <AntDesign name="closecircleo" size={22} color="#706969" />
      </TouchableOpacity>

      <ProductCard data={item} link={constructProductLink(item)} />

      <TouchableOpacity
        style={styles.cartButton}
        onPress={() => {
          item.isInCart ? router.push("/(tabs)/cart") : handleAddToCart(item);
        }}
      >
        <Text style={styles.cartButtonText}>
          {item.isInCart ? "Go to Cart" : "Add to Cart"}
        </Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#e74c3c" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {products.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Emptywishlist />
        </View>
      ) : (
        <>
          {/* <Text style={styles.title}>My Wishlist</Text> */}
          <FlatList
            data={products}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            numColumns={2}
            contentContainerStyle={styles.listContainer}
            columnWrapperStyle={styles.columnWrapper}
          />
        </>
      )}

      {/* Variant Selection Modal */}
      <Modal visible={variantModalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <TouchableOpacity
            onPress={() => setVariantModalVisible(false)}
            style={styles.modalClose}
          >
            <AntDesign name="close" size={24} color="black" />
          </TouchableOpacity>
          {selectedProduct && <ProductVariants product={selectedProduct} onClose={() => setVariantModalVisible(false)} />}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    paddingHorizontal: 10,
    width: "100%",
  },
  listContainer: {
    paddingBottom: 15,
    paddingHorizontal: 4,
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 12,
  },
  productCardContainer: {
    backgroundColor: "fffff",
    borderRadius: 10,
    width: "48%",
    position: "relative",
  },
  removeButton: {
    position: "absolute",
    right: 12,
    top: 12,
    zIndex: 10,
    backgroundColor: "#f7efef",
    borderRadius: "50%",
  },
  cartButton: {
    backgroundColor: "#e74c3c",
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: "center",
  },
  cartButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  modalClose: {
    alignSelf: "flex-end",
    marginTop: 100,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
