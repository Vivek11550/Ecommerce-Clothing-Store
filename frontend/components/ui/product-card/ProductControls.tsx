import { RelativePathString, useRouter } from "expo-router";
import { Heart } from "lucide-react-native";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

import {
  addProductToWishList,
  removeProductFromWishList,
} from "@/libs/apis/api-user";
import { incrementTotalCartItems } from "@/redux/cartSlice";
import { RootState } from "@/redux/store";
import { hideLoader, openLoginModel, showLoader } from "@/redux/uiSlice";
import { AxiosError } from "axios";
import { addProductToCart } from "../../../libs/apis/api-user";
import {
  getErrorMessage,
  percentageOff,
  showErrorToast,
  showSuccessToast,
} from "../../../libs/helper";
import { ProductDataType, VariantType } from "../../../libs/types/common-types";
import { ProductVariantsTypes } from "../../../libs/types/public-types";
import {
  AddToCartTypes,
  UserInSessionTypes,
} from "../../../libs/types/user-types";
import ColorsRadioFields from "../product-card/ColorsRadioFields";
import SizesRadioField from "../product-card/SizesRadioField";

export default function Productcontrols({
  product,
}: {
  product: ProductDataType;
}) {
  const dispatch = useDispatch();
  const router = useRouter();
  const user = useSelector((state: RootState) => state.user);
  const allSizes = [...new Set(product.variants.map((v) => v.size))];
  const [size, setSize] = useState<string>(allSizes[0] || "");
  const [color, setColor] = useState<string>("");
  const [variantToDisplay, setVariantToDisplay] =
    useState<ProductVariantsTypes>(product.variants[0]);
  const [isAddedToCart, setIsAddedToCart] = useState<boolean>(false);
  const [loggedInUser, setLoggedInUser] = useState<UserInSessionTypes>();
  const [isInWishlist, setIsInWishlist] = useState(false);

  const scaleAnim = useRef(new Animated.Value(1)).current;

  const availableColors: VariantType[] = useMemo(() => {
    if (!size) return [];
    const filtered = product.variants
      .filter((v: { size: string }) => v.size === size)
      .map((variant) => variant.color);

    return Array.from(new Map(filtered.map((c) => [c.value, c])).values());
  }, [size, product.variants]);

  useEffect(() => {
    if (color && !availableColors.find((c) => c.value === color)) {
      setColor("");
    }
  }, [availableColors, color]);

  useEffect(() => {
    const selected = product.variants.find(
      (v) => v.size === size && v.color.value === color
    );
    if (selected) {
      setVariantToDisplay(selected);
      return;
    }

    const sizeVariants = product.variants.filter((v) => v.size === size);
    if (sizeVariants.length > 0) {
      let best = sizeVariants[0];
      let bestPrice = best.discount
        ? percentageOff(best.mrp, best.discount)
        : best.mrp;

      sizeVariants.forEach((v) => {
        const price = v.discount ? percentageOff(v.mrp, v.discount) : v.mrp;
        if (price < bestPrice) {
          best = v;
          bestPrice = price;
        }
      });

      setVariantToDisplay(best);
    } else {
      setVariantToDisplay(product.variants[0]);
    }
  }, [size, color, product.variants]);

  const isOutOfStock =
    size &&
    color &&
    variantToDisplay.quantity - variantToDisplay.soldQuantity <= 0;

  const stockLeft = variantToDisplay.quantity - variantToDisplay.soldQuantity;

  const selectedColor = availableColors.find((c) => c.value === color);
  const isAddToCartDisabled = !(size && color);

  const handleAddToCart = async () => {
    if (!user || !user._id) {
      dispatch(openLoginModel());
      return;
    }

    try {
      if (!size || !selectedColor || !product._id) {
        showErrorToast("Please select a size and color.");
        return;
      }

      dispatch(showLoader());
      const cartItem: AddToCartTypes = {
        productId: product._id,
        size,
        color: {
          label: selectedColor.label,
          value: selectedColor.value,
        },
        quantity: 1,
      };

      await addProductToCart(cartItem);
      setIsAddedToCart(true);
      showSuccessToast("Product added to cart");
      dispatch(incrementTotalCartItems(1));
    } catch (err: any) {
      showErrorToast(getErrorMessage(err));
    } finally {
      dispatch(hideLoader());
    }
  };

  useEffect(() => {
    setLoggedInUser(user);
  }, [user]);

  useEffect(() => {
    if (loggedInUser?.role === "USER" && loggedInUser.wishlist) {
      setIsInWishlist(loggedInUser.wishlist.includes(product._id));
    } else {
      setIsInWishlist(false);
    }
  }, [loggedInUser, product._id]);

  const handleToggleWishlist = async (): Promise<void> => {
    if (!user || !user._id) {
      dispatch(openLoginModel());
      return;
    }

    try {
      dispatch(showLoader());

      let response;
      if (isInWishlist) {
        response = await removeProductFromWishList(product._id);
      } else {
        response = await addProductToWishList(product._id);
      }

      if (isInWishlist) {
        showSuccessToast("Product removed from your wishlist.");
      } else {
        showSuccessToast("Product added to your wishlist!");
      }
    } catch (error: unknown) {
      showErrorToast(getErrorMessage(error as AxiosError));
    } finally {
      dispatch(hideLoader());
    }
  };

  const toggleWishlistAnimation = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.3,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.priceText}>
        ₹
        {variantToDisplay.discount
          ? variantToDisplay.sellingPrice.toFixed(2)
          : variantToDisplay.mrp.toFixed(2)}
        /-
        {variantToDisplay.discount && (
          <>
            <Text style={styles.strike}>
              {" "}
              ₹{variantToDisplay.mrp.toFixed(2)}/-
            </Text>
            <Text style={styles.discount}>
              {" "}
              ({variantToDisplay.discount}% OFF)
            </Text>
          </>
        )}
      </Text>

      <View style={styles.section}>
        <Text style={styles.label}>Select Size</Text>
        <SizesRadioField
          sizes={allSizes.map((s) => ({ label: s.toUpperCase(), value: s }))}
          value={size}
          onChange={setSize}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Select Color</Text>
        <ColorsRadioFields
          colors={availableColors}
          value={color}
          onChange={setColor}
        />
      </View>

      {(size || color) && (
        <View style={{ marginBottom: 10 }}>
          {size ? (
            <Text style={styles.info}>Size: {size.toUpperCase()}</Text>
          ) : null}
          {selectedColor ? (
            <Text style={styles.info}>Color: {selectedColor?.label}</Text>
          ) : null}
          {size && color && !isOutOfStock && (
            <Text style={styles.stockIndicator}>
              {stockLeft > 5 ? "In Stock" : `Only ${stockLeft} left!`}
            </Text>
          )}
        </View>
      )}

      <View style={styles.buttonRow}>
        {!isOutOfStock && !isAddedToCart ? (
          <TouchableOpacity
            disabled={isAddToCartDisabled}
            onPress={handleAddToCart}
            style={[
              styles.cartButton,
              (isOutOfStock || isAddToCartDisabled) && styles.disabled,
            ]}
          >
            <Text style={styles.cartText}>Add to Cart</Text>
          </TouchableOpacity>
        ) : isAddedToCart ? (
          <TouchableOpacity
            onPress={() => {
              router.push("(tabs)/cart" as RelativePathString);
            }}
            style={[
              styles.cartButton,
              (isOutOfStock || isAddToCartDisabled) && styles.disabled,
            ]}
          >
            <Text style={styles.cartText}>Go to Cart →</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            disabled
            style={[
              styles.cartButton,
              (isOutOfStock || isAddToCartDisabled) && styles.disabled,
            ]}
          >
            <Text style={styles.cartText}>Out of Stock</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={() => {
            toggleWishlistAnimation();
            handleToggleWishlist();
          }}
        >
          <Animated.View
            style={[
              styles.wishlistButton,
              isInWishlist && {
                borderColor: "#d32f2f",
                backgroundColor: "#ffe6e6",
              },
              { transform: [{ scale: scaleAnim }] },
            ]}
          >
            <Heart color={isInWishlist ? "#d32f2f" : "#888"} size={20} />
          </Animated.View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 7,
    paddingVertical: 24,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#eee",
  },
  priceText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#222",
    marginBottom: 12,
  },
  strike: {
    textDecorationLine: "line-through",
    color: "#888",
    fontSize: 16,
    fontWeight: "500",
  },
  discount: {
    color: "#d32f2f",
    fontWeight: "600",
    fontSize: 14,
  },
  section: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  info: {
    fontSize: 14,
    color: "#555",
  },
  stockIndicator: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: "600",
    color: "#388e3c", 
  },
  buttonRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 24,
    gap: 12,
  },
  cartButton: {
    flex: 1,
    backgroundColor: "#d32f2f",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: {
    backgroundColor: "#ccc",
  },
  cartText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  wishlistButton: {
    borderWidth: 1.5,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
});
