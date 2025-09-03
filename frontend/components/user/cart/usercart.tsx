import Loading from "@/components/layout/Loader";
import ConfirmButton from "@/components/user/cart/ConfirmButton";
import CustomDialog from "@/components/user/cart/Dialog";
import { AntDesign, Ionicons } from "@expo/vector-icons";
import { AxiosError } from "axios";
import { RelativePathString, router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

import PriceCart from "./PriceCart";

import { getCartOrders, removeFromCart } from "@/libs/apis/api-user";
import {
  getErrorMessage,
  showErrorToast,
  showSuccessToast,
} from "@/libs/helper";
import {
  CartItem,
  CartItemStatus,
  CartOrdersDataTypes,
  CartState,
} from "@/libs/types/user-types";
import { updateCartSlice } from "@/redux/cartSlice";
import { RootState } from "@/redux/store";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import axios from "axios";
import Emptycart from "./emptycart";
import QuantitySelect from "./select";
import CheckDeliveryAvl from "./CheckDeliveryAvl";

const { width: screenWidth } = Dimensions.get("window");

export default function CartPage() {
  const dispatch = useDispatch();
  const [cartOrders, setCartOrders] = useState<CartOrdersDataTypes | null>(
    null
  );
  const cartState = useSelector((state: RootState) => state.cart);
  const [openConfirm, setOpenConfirm] = useState<boolean>(false);
  const [idToDelete, setIdToDelete] = useState<string>("");
  const [confirmVal, setConfirmVal] = useState<boolean>(false);
  const pendingToastRef = useRef<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchCartOrders = useCallback(
    async (abortController: AbortController, showLoading = true) => {
      if (showLoading) dispatch(showLoader());
      setLoading(true);
      try {
        const response = await getCartOrders(cartState, abortController);
        let ordersData: CartOrdersDataTypes | null = response?.data?.data;
        if (ordersData) {
          ordersData.cartItems = ordersData.cartItems.map((item) => {
            return {
              ...item,
              pictures: item.pictures.replace(
                "localhost",
                `${process.env.EXPO_PUBLIC_BACKEND_IP}`
              ),
            };
          });
        }
        setCartOrders(ordersData);

        if (pendingToastRef.current) {
          showSuccessToast(pendingToastRef.current);
          pendingToastRef.current = "";
        }
        if (ordersData?.couponRemovalMsg) {
          dispatch(updateCartSlice({ promoCode: "" }));
          showErrorToast(ordersData.couponRemovalMsg);
        }
      } catch (error) {
        pendingToastRef.current = "";
        if (!cartState.couponId && cartState.promoCode) {
          dispatch(updateCartSlice({ promoCode: "" }));
        }
        if (axios.isAxiosError(error)) {
          if (!error.name || error.name !== "CanceledError") {
            showErrorToast(getErrorMessage(error as AxiosError));
          }
        }
      } finally {
        if (showLoading) dispatch(hideLoader());
        setLoading(false);
        setRefreshing(false);
      }
    },
    [dispatch, cartState]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchCartOrders(controller);
    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [fetchCartOrders]);

  useEffect(() => {
    const controller = new AbortController();
    const deleteHandlerBackend = async () => {
      try {
        dispatch(showLoader());
        const productToDelete = cartOrders?.cartItems.find(
          (item) => item.itemId === idToDelete
        );
        await removeFromCart(idToDelete, controller);

        const updatedCartItemsState: CartItemStatus[] = cartOrders?.cartItems
          ? cartOrders.cartItems
              .filter((item) => item.itemId !== idToDelete)
              .map((item) => ({
                itemId: item.itemId,
                quantity: item.quantity,
                isSelected: item.isSelected,
              }))
          : [];

        const updatedState: Partial<CartState> = {
          itemState: updatedCartItemsState,
          promoCode: cartState.promoCode,
          couponId: cartOrders?.appliedCoupon?._id || "",
          totalCartItems: updatedCartItemsState.length,
        };
        dispatch(updateCartSlice(updatedState));

        showSuccessToast(
          productToDelete
            ? `${productToDelete.title} removed from cart successfully!`
            : "Item removed from cart successfully!"
        );
      } catch (e: unknown) {
        showErrorToast(getErrorMessage(e as AxiosError));
      } finally {
        setIdToDelete("");
        setConfirmVal(false);
        dispatch(hideLoader());
      }
    };

    if (confirmVal && idToDelete) {
      deleteHandlerBackend();
    } else {
      setConfirmVal(false);
    }

    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [confirmVal, dispatch, idToDelete, cartOrders, cartState]);

  const deleteHandler = useCallback((itemId: string): void => {
    setOpenConfirm(true);
    setIdToDelete(itemId);
  }, []);

  const changeSelectStatus = useCallback(
    (itemId: string): void => {
      if (cartOrders?.cartItems?.length) {
        const cartItemstate: CartItemStatus[] = cartOrders.cartItems.map(
          (item) =>
            item.itemId === itemId
              ? {
                  itemId: item.itemId,
                  quantity: item.quantity,
                  isSelected: !item.isSelected,
                }
              : {
                  itemId: item.itemId,
                  quantity: item.quantity,
                  isSelected: item.isSelected,
                }
        );

        const updatedState: Partial<CartState> = {
          itemState: cartItemstate,
          promoCode: cartState.promoCode,
          couponId: cartOrders.appliedCoupon?._id || "",
          totalCartItems: cartItemstate.length,
        };
        dispatch(updateCartSlice(updatedState));
        const product = cartOrders.cartItems.find(
          (item) => item.itemId === itemId
        );
        if (product) {
          pendingToastRef.current = !product.isSelected
            ? `${product.title} selected for payment`
            : `${product.title} unselected for payment`;
        }
      }
    },
    [cartOrders, cartState, dispatch]
  );

  const onCouponApply = useCallback(
    (newPromoCode: string): void => {
      let cartItemstate: CartItemStatus[] = [];
      if (cartOrders?.cartItems?.length) {
        cartItemstate = cartOrders.cartItems.map((item) => ({
          itemId: item.itemId,
          quantity: item.quantity,
          isSelected: item.isSelected,
        }));
      }

      const updatedState: Partial<CartState> = {
        itemState: cartItemstate,
        promoCode: newPromoCode,
        couponId: cartOrders?.appliedCoupon?._id || "",
        totalCartItems: cartItemstate.length,
      };
      dispatch(updateCartSlice(updatedState));
      if (newPromoCode) {
        pendingToastRef.current = `Coupon "${newPromoCode}" applied successfully!`;
      } else {
        pendingToastRef.current = `Coupon "${cartOrders?.appliedCoupon?.promoCode}" removed successfully!`;
      }
    },
    [cartOrders, dispatch]
  );

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    const controller = new AbortController();
    fetchCartOrders(controller, false);
  }, [fetchCartOrders]);

  const btnEnable =
    cartOrders?.cartItems?.length &&
    cartOrders?.cartItems?.some((item) => item.isSelected);

  const changeQuantity = useCallback(
    (itemId: string, newQuantity: string): void => {
      if (cartOrders?.cartItems?.length) {
        const cartItemstate: CartItemStatus[] = cartOrders.cartItems.map(
          (item) =>
            item.itemId === itemId
              ? {
                  itemId: item.itemId,
                  quantity: parseInt(newQuantity),
                  isSelected: true,
                }
              : {
                  itemId: item.itemId,
                  quantity: item.quantity,
                  isSelected: item.isSelected,
                }
        );

        const updatedState: Partial<CartState> = {
          itemState: cartItemstate,
          promoCode: cartState.promoCode,
          couponId: cartOrders.appliedCoupon?._id || "",
          totalCartItems: cartItemstate.length || 0,
        };
        dispatch(updateCartSlice(updatedState));
        const product = cartOrders.cartItems.find(
          (item) => item.itemId === itemId
        );
        if (product) {
          pendingToastRef.current = `Quantity for ${product.title} changed to ${newQuantity}`;
        }
      }
    },
    [cartOrders, cartState, dispatch]
  );

  const selectedItemsCount = cartOrders?.cartItems?.filter(
    (item) => item.isSelected
  ).length;

  const renderCartItem = ({ item }: { item: CartItem }) => {
    return (
      <>
        <View
          key={`cart-products-mobile-${item.itemId}`}
          style={[
            styles.cartItemCard,
            !item.inventory && styles.outOfStockItem,
          ]}
        >
          <View style={styles.itemMainRow}>
            <TouchableOpacity
              onPress={() => changeSelectStatus(item.itemId)}
              style={[
                styles.checkbox,
                item.isSelected
                  ? styles.checkboxSelected
                  : styles.checkboxUnselected,
                !item.inventory && styles.checkboxDisabled,
              ]}
              disabled={!item.inventory}
            >
              {item.isSelected && (
                <Ionicons name="checkmark" size={15} color="black" />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push(item.link as RelativePathString)}
              style={styles.itemImageContainer}
            >
              <Image
                source={{
                  uri: item.pictures,
                }}
                style={styles.itemImage}
                resizeMode="cover"
              />
            </TouchableOpacity>

            {/* Product Info */}
            <View style={styles.itemDetails}>
              <TouchableOpacity
                onPress={() => router.push(item.link as RelativePathString)}
              >
                <Text style={styles.itemTitle} numberOfLines={2}>
                  {item.title}
                </Text>
              </TouchableOpacity>

              <View style={styles.colorSizeRow}>
                <View
                  style={[
                    styles.colorCircle,
                    item.color.value === "multi"
                      ? styles.multiColorIndicator
                      : { backgroundColor: item.color.value },
                  ]}
                />
                <Text style={styles.itemColorText}>{item.color.label}</Text>
                <Text style={styles.itemSizeText}>
                  Size: {item.size.toUpperCase()}
                </Text>
              </View>

              {item.isVariantAvl && (
                <Text style={styles.itemPrice}>
                  ₹{item.sellingPrice.toFixed(2)}
                  {item.discountAmt && (
                    <>
                      <Text style={styles.itemMrp}>
                        {" "}
                        ₹{item.mrp.toFixed(2)}
                      </Text>
                      <Text style={styles.itemDiscountPercent}>
                        {" "}
                        ({item.discountPercent}% OFF)
                      </Text>
                    </>
                  )}
                </Text>
              )}

              {!item.inventory && (
                <Text style={styles.outOfStockText}>Out Of Stock</Text>
              )}
              {item.inventory > 0 && item.inventory < 5 && (
                <Text style={styles.lowStockText}>
                  (Only {item.inventory} Left In Stock)
                </Text>
              )}
            </View>
          <TouchableOpacity
                 onPress={() => deleteHandler(item.itemId)}
              style={styles.removeButton}
               >
                 <AntDesign name="closecircleo" size={22} color="#706969" />
               </TouchableOpacity>
          </View>

          {item.inventory && item.isVariantAvl && (
            <View style={styles.quantityTotalRow}>
              <View style={styles.quantitySelectorContainer}>
                <Text style={styles.quantityLabel}>Qty:</Text>
                <QuantitySelect
                  quantity={item.quantity}
                  onChangeQuantity={(qty) =>
                    changeQuantity(item.itemId, qty.toString())
                  }
                  maxCount={item.inventory > 0 ? item.inventory : null}
                />
              </View>
              {item.inventory ? (
                <Text style={styles.itemTotalAmount}>
                  Total: ₹ {item.totalAmount.toFixed(2)} /-
                </Text>
              ) : null}
            </View>
          )}

          {/* Action Buttons */}
          {/* <View style={styles.actionButtonsContainer}>
            {item.inventory && (
              <TouchableOpacity
                onPress={() => changeSelectStatus(item.itemId)}
                style={[
                  styles.actionButtonBase,
                  item.isSelected
                    ? styles.actionButtonUnselect
                    : styles.actionButtonSelect,
                  item.inventory < item.quantity && styles.actionButtonDisabled,
                ]}
                disabled={item.inventory < item.quantity}
              >
                <Text style={styles.actionButtonText}>
                  {item.isSelected
                    ? "Unselect For Payment"
                    : "Select For Payment"}
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={() => deleteHandler(item.itemId)}
              style={styles.removeButton}
            >
              <Text style={styles.removeButtonText}>Remove</Text>
            </TouchableOpacity>
          </View> */}
        </View>
      </>
    );
  };

  return (
    <View style={styles.fullScreenContainer}>
      {loading && !cartOrders?.cartItems?.length ? (
        <Loading />
      ) : !cartOrders?.cartItems?.length ? (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "white",
          }}
        >
          <Emptycart />
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollViewContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          stickyHeaderIndices={[0]} //
        >
          <View style={styles.selectedItemsCountContainer}>
            <Text style={styles.selectedItemsCountText}>
              Selected Items: {selectedItemsCount || 0}
            </Text>
          </View>
          <View style={styles.deliveryAvailabilitySection}>
            <CheckDeliveryAvl refreshing={refreshing} />
          </View>

          <FlatList
            data={cartOrders?.cartItems || []}
            renderItem={renderCartItem}
            keyExtractor={(item) => item.itemId.toString()}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
          />

          {cartOrders?.priceData ? (
            <PriceCart
              data={cartOrders.priceData}
              onCouponApply={onCouponApply}
              promoCode={cartState.promoCode}
            />
          ) : null}

          {cartOrders?.priceData && (
            <View style={styles.checkoutButtonContainer}>
              <TouchableOpacity
                onPress={() =>
                  router.push("/(checkout)/address" as RelativePathString)
                }
                style={[
                  styles.proceedToCheckoutButton,
                  !btnEnable && styles.proceedToCheckoutButtonDisabled,
                ]}
                disabled={!btnEnable}
              >
                <Text style={styles.proceedToCheckoutButtonText}>Checkout</Text>
              </TouchableOpacity>
            </View>
          )}

          <CustomDialog
            title="Are you sure you want to remove this product from cart?"
            open={openConfirm}
            onclose={(open: boolean) => setOpenConfirm(open)}
          >
            <ConfirmButton
              handleConfirm={(status) => {
                setOpenConfirm(false);
                setConfirmVal(status);
              }}
            />
          </CustomDialog>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreenContainer: {
    flex: 1,
    backgroundColor: "#FFFFF",
    width: "100%",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  headerIcon: {
    paddingHorizontal: 10,
  },
  scrollView: {
  position:"relative",
   backgroundColor:"FEFEFE",
  
  },
  scrollViewContent: {
    paddingHorizontal: 15,
    gap: 20,
  },
  deliveryAvailabilitySection: {},
  selectedItemsCountContainer: {
    width: "100%",
    backgroundColor: "#FFF8F8",
    borderRadius: 2,
    paddingVertical: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedItemsCountText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4A4A4A",
    textAlign: "center",
  },
  cartItemCard: {
   backgroundColor: "#FFFFFF",
  borderRadius: 6,
  padding: 12,
  marginBottom: 16,
  // iOS shadow
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.15,
  shadowRadius: 6,
  // Android shadow
  elevation: 2,
  },
  itemSeparator: {
    height: 10,
  },
  outOfStockItem: {
    opacity: 0.5,
  },
  itemMainRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 15,
    position: "relative",
  },
  checkbox: {
    position: "absolute",
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    left: 1,
    top: 1,
    elevation: 2,
    zIndex: 10,
  },
  checkboxSelected: {
    backgroundColor: "white",
    borderColor: "white",
  },
  checkboxUnselected: {
    backgroundColor: "white",
    borderColor: "#f2eded",
  },
  checkboxDisabled: {
    opacity: 0.5,
  },
  itemImageContainer: {
    width: 110,
    height: 150,
    borderRadius: 4,
    overflow: "hidden",
    flexShrink: 0,
  },
  itemImage: {
    width: "100%",
    height: "100%",
  },
  itemDetails: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  colorSizeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  colorCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  multiColorIndicator: {
    backgroundColor: "transparent",
    borderStyle: "dashed",
  },
  itemColorText: {
    fontSize: 14,
    color: "#333",
  },
  itemSizeText: {
    fontSize: 14,
    color: "#888",
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  itemMrp: {
    fontSize: 12,
    color: "#999",
    textDecorationLine: "line-through",
    marginLeft: 8,
  },
  itemDiscountPercent: {
    fontSize: 10,
    color: "#22C55E",
    marginLeft: 4,
  },
  outOfStockText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#EF4444",
  },
  lowStockText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#EF4444",
    marginTop: 4,
  },
  quantityTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 10,
  },
  quantitySelectorContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  quantityLabel: {
    fontSize: 15,
    color: "#555",
  },
  quantitySelectTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minWidth: 80,
  },
  // picker: {
  //   height: 40,
  //   width: 80,
  //   borderWidth: 1,
  //   borderColor: "#ccc",
  // },
  itemTotalAmount: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },

  removeButton: {
    position: "absolute",
  right: -5,
  top: -5,
  zIndex: 10,
  backgroundColor: "white",
  borderRadius: 20, 
 
  alignItems: "center",
  justifyContent: "center",
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.1,
  shadowRadius: 2,
  elevation: 2,
  },

  checkoutButtonContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#EEE",
   backgroundColor:"white",
    bottom: 0,
    left: 0,
    right: 0,
     
  },
  proceedToCheckoutButton: {
    backgroundColor: "#E40046",
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  proceedToCheckoutButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  proceedToCheckoutButtonDisabled: {
    opacity: 0.5,
  },
  emptyCartContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#F5F5F5",
  },
  emptyCartImage: {
    width: 250,
    height: 250,
    marginBottom: 20,
  },
  emptyCartText: {
    fontSize: 18,
    textAlign: "center",
    padding: 20,
    backgroundColor: "white",
    borderRadius: 8,
    lineHeight: 25,
    color: "#333",
    marginBottom: 20,
  },
  emptyCartButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: "#E40046",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCartButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});
