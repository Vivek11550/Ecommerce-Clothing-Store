import React, { useMemo, useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useDispatch } from "react-redux";
import { showLoader, hideLoader } from "@/redux/uiSlice";
import { incrementTotalCartItems } from "@/redux/cartSlice";
import { addProductToCart } from "@/libs/apis/api-user";
import {
  getErrorMessage,
  showErrorToast,
  showSuccessToast,
} from "@/libs/helper";
import type { AddToCartTypes } from "@/libs/types/user-types";
import type { WishlistProductCardType } from "@/libs/types/common-types";
import ColorsRadioFields from "@/components/ui/product-card/ColorsRadioFields";
import SizesRadioField from "@/components/ui/product-card/SizesRadioField";

export default function ProductVariants({
  product,
  onClose,
}: {
  product: WishlistProductCardType;
  onClose: () => void;
}) {
  const dispatch = useDispatch();
  const router = useRouter();

  const variants = product.variants;
  const allSizes = [...new Set(variants.map((variant) => variant.size))];
  const [size, setSize] = useState<string>(allSizes[0] || "");
  const [color, setColor] = useState<string>("");
  const [isAddedToCart, setIsAddedToCart] = useState(false);

  const availableColors = useMemo(() => {
    if (!size) return [];
    const filteredColors = variants
      .filter((variant) => variant.size === size)
      .map((variant) => variant.color);
    return Array.from(
      new Map(filteredColors.map((c) => [c.value, c])).values()
    );
  }, [size, variants]);

  useEffect(() => {
    if (color && !availableColors.some((c) => c.value === color)) {
      setColor("");
    }
  }, [availableColors, color]);

  const handleAddToCart = async () => {
    try {
      const colorObj = availableColors.find((c) => c.value === color);
      if (!size || !colorObj || !product) return;

      dispatch(showLoader());

      const cartItem: AddToCartTypes = {
        productId: product.id,
        size,
        color: {
          label: colorObj.label,
          value: colorObj.value,
        },
        quantity: 1,
      };

      await addProductToCart(cartItem);
      setIsAddedToCart(true);
      if (!isAddedToCart) {
        showSuccessToast("Product Added to Cart");
      }

      dispatch(incrementTotalCartItems(1));
      dispatch(hideLoader());
      onClose()
      router.push("/(tabs)/cart");
    } catch (error) {
      showErrorToast(getErrorMessage(error as any));
      dispatch(hideLoader());
    }
  };

  const selectedColor = availableColors.find((c) => c.value === color);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Select Size</Text>
      <SizesRadioField
        sizes={allSizes.map((s) => ({ label: s.toUpperCase(), value: s }))}
        value={size}
        onChange={setSize}
      />

      <Text style={styles.label}>Select Color</Text>
      <ColorsRadioFields
        colors={availableColors}
        value={color}
        onChange={setColor}
      />

      {/* Selected Summary */}
      <View style={styles.summary}>
        {size && (
          <Text style={styles.summaryText}>
            <Text style={styles.bold}>Size:</Text> {size.toUpperCase()}
          </Text>
        )}
        {color && (
          <Text style={styles.summaryText}>
            <Text style={styles.bold}>Color:</Text> {selectedColor?.label}
          </Text>
        )}
      </View>

      {/* Add to Cart Button */}
      <TouchableOpacity style={styles.button} onPress={handleAddToCart}>
        <Text style={styles.buttonText}>Save & Continue</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    padding: 16,
    gap: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  summary: {
    marginTop: 12,
  },
  summaryText: {
    fontSize: 14,
    marginBottom: 4,
    color: "#333",
  },
  bold: {
    fontWeight: "700",
  },
  button: {
    backgroundColor: "#e74c3c",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
