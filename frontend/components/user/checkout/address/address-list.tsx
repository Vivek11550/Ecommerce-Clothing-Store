import { Ionicons } from "@expo/vector-icons";
import { RelativePathString, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import ConfirmButton from "@/components/user/cart/ConfirmButton";
import CustomDialog from "@/components/user/cart/Dialog";
import PriceCart from "../../cart/PriceCart";

import {
  setBillingAddress,
  setShippingAddress,
  updateCartSlice,
} from "@/redux/cartSlice";
import { RootState } from "@/redux/store";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { updateUser } from "@/redux/userSlice";
import { useDispatch, useSelector } from "react-redux";

import { deleteAddress, getCartOrders } from "@/libs/apis/api-user";
import {
  getErrorMessage,
  showErrorToast,
  showSuccessToast,
} from "@/libs/helper";
import { Address, CartOrdersDataTypes } from "@/libs/types/user-types";
import axios, { AxiosError } from "axios";
import AddAddressDialog from "./add-address-dialog";

const MAX_ADDRESS_COUNT = 4;



export default function Addresslist() {
  const router = useRouter();
  const dispatch = useDispatch();

  const [deleteAddressId, setDeleteAddressId] = useState("");
  const [showAddAddressDialog, setShowAddAddressDialog] =
    useState<boolean>(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);
  const [isShippingSameAsBilling, setIsShippingSameAsBilling] =
    useState<boolean>(false);
  const [cartOrders, setCartOrders] = useState<CartOrdersDataTypes | null>(
    null
  );
  const [confirmVal, setConfirmVal] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);

  const user = useSelector((state: RootState) => state.user);
  const cart = useSelector((state: RootState) => state.cart);

  const addressCount = user?.addresses?.length || 0;

  const shippingAdd: Address | null = cart?.shippingAddress?._id
    ? cart.shippingAddress
    : null;
  const billingAdd: Address | null = cart?.billingAddress?._id
    ? cart.billingAddress
    : null;

  useEffect(() => {
    if (!cart.shippingAddress?._id && user?.addresses?.length > 0) {
      const primaryAddress = user.addresses.find((addr) => addr.isPrimary);
      if (primaryAddress) {
        dispatch(
          updateCartSlice({
            shippingAddress: primaryAddress,
            billingAddress: primaryAddress,
          })
        );
        setIsShippingSameAsBilling(true);
      }
    }

    if (
      cart.shippingAddress?._id &&
      cart.shippingAddress?._id === cart.billingAddress?._id
    ) {
      setIsShippingSameAsBilling(true);
    } else {
      setIsShippingSameAsBilling(false);
    }
  }, [user.addresses, dispatch, cart?.shippingAddress, cart?.billingAddress]);

  useEffect(() => {
    const controller = new AbortController();
    const getCartOrderHandler = async () => {
      dispatch(showLoader());
      setLoading(true);
      try {
        const query = new URLSearchParams();
        query.append("selected", "true");
        const response = await getCartOrders(cart, controller, query);
        const ordersData: CartOrdersDataTypes | null = response?.data?.data;
        if (!ordersData?.cartItems?.length) {
          router.push("/(tabs)/cart" as RelativePathString);
          showErrorToast(
            "Your cart is empty. Please add items before proceeding to checkout."
          );
        }
        setCartOrders(ordersData);
      } catch (e) {
        if (axios.isAxiosError(e)) {
          if (!e.name || e.name !== "CanceledError") {
            showErrorToast(getErrorMessage(e as AxiosError));
          }
        }
        setCartOrders(null);
      } finally {
        dispatch(hideLoader());
        setLoading(false);
      }
    };

    getCartOrderHandler();

    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [router, dispatch, cart]);

  useEffect(() => {
    const controller = new AbortController();
    const deleteHandler = async () => {
      try {
        dispatch(showLoader());
        await deleteAddress({ userId: user._id, addressId: deleteAddressId });
        const updatedAddresses =
          user?.addresses?.filter((item) => item._id !== deleteAddressId) || [];
        dispatch(updateUser({ ...user, addresses: updatedAddresses }));

        if (cart.shippingAddress?._id === deleteAddressId) {
          const primaryAddress = updatedAddresses.find(
            (addr) => addr.isPrimary
          );
          if (primaryAddress) {
            dispatch(setShippingAddress(primaryAddress));
            if (isShippingSameAsBilling) {
              dispatch(setBillingAddress(primaryAddress));
            } else {
              if (cart.billingAddress?._id === deleteAddressId) {
                dispatch(setBillingAddress(primaryAddress));
              } else if (!cart.billingAddress?._id && primaryAddress) {
                dispatch(setBillingAddress(primaryAddress));
              }
            }
          } else {
            dispatch(setShippingAddress(null));
            dispatch(setBillingAddress(null));
            setIsShippingSameAsBilling(false);
          }
        } else if (cart.billingAddress?._id === deleteAddressId) {
          const primaryAddress = updatedAddresses.find(
            (addr) => addr.isPrimary
          );
          if (primaryAddress) {
            dispatch(setBillingAddress(primaryAddress));
          } else {
            dispatch(setBillingAddress(null));
          }
        }

        showSuccessToast("The address has been successfully removed");
      } catch (e) {
        showErrorToast(getErrorMessage(e as AxiosError));
      } finally {
        setConfirmVal(false);
        setDeleteAddressId("");
        dispatch(hideLoader());
        setIsDeleteDialogOpen(false);
      }
    };

    if (confirmVal && deleteAddressId) {
      deleteHandler();
    } else {
      setConfirmVal(false);
    }

    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [
    confirmVal,
    dispatch,
    deleteAddressId,
    cart,
    isShippingSameAsBilling,
    user,
  ]);

  const handleCheckboxChange = (checked: boolean) => {
    setIsShippingSameAsBilling(checked);
    if (checked) {
      if (cart.shippingAddress) {
        dispatch(setBillingAddress(cart.shippingAddress));
      } else {
        showErrorToast("Please select a shipping address first.");
        setIsShippingSameAsBilling(false);
      }
    } else {
      dispatch(setBillingAddress(null));
    }
  };

  const handleSelectAddress = useCallback(
    (address: Address, type: "shipping" | "billing" | "both") => {
      if (type === "shipping" || type === "both") {
        dispatch(setShippingAddress(address));
      }
      if (type === "billing" || type === "both" || isShippingSameAsBilling) {
        dispatch(setBillingAddress(address));
      }

      if (isShippingSameAsBilling) {
        showSuccessToast("Shipping & Billing Address updated!");
      } else if (type === "shipping") {
        showSuccessToast("Shipping Address updated!");
      } else if (type === "billing") {
        showSuccessToast("Billing Address updated!");
      }

      if (
        isShippingSameAsBilling &&
        type === "shipping" &&
        address._id !== billingAdd?._id
      ) {
        dispatch(setBillingAddress(address));
      }
    },
    [dispatch, isShippingSameAsBilling, shippingAdd, billingAdd]
  );

  const triggerDelete = (addressId?: string) => {
    if (!addressId) return;
    setDeleteAddressId(addressId);
    setIsDeleteDialogOpen(true);
  };

  const availableAddresses = [...(user?.addresses || [])]
    .sort((a, b) => (a.isPrimary ? -1 : b.isPrimary ? 1 : 0))
    .filter((add) => {
      const isShipping = shippingAdd && add._id === shippingAdd._id;
      const isBilling = billingAdd && add._id === billingAdd._id;

      if (isShipping) return false;
      if (isShippingSameAsBilling && isBilling) return false;
      if (!isShippingSameAsBilling && isBilling) return false;

      return true;
    });

  const handleAddAddressClick = () => {
    if (addressCount >= MAX_ADDRESS_COUNT) {
      showErrorToast(
        `Address Limit Reached. You cannot add more than ${MAX_ADDRESS_COUNT} addresses`
      );
    } else {
      setShowAddAddressDialog(true);
    }
  };

  const isAddressAvl: boolean = Boolean(
    cart?.shippingAddress && cart?.billingAddress
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E40046" />
        <Text style={styles.loadingText}>Loading addresses...</Text>
      </View>
    );
  }

  if (!user || !user.addresses) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.noDataText}>No user data or addresses found.</Text>
        <TouchableOpacity
          onPress={() => router.push("/login" as RelativePathString)}
          style={styles.retryButton}
        >
          <Text style={styles.retryButtonText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.fullScreenContainer}>
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <Text style={styles.sectionTitle}>Select Delivery Address</Text>

     
        {shippingAdd ? (
          <View style={styles.addressCard}>
            <View style={styles.addressHeader}>
              <Text style={styles.addressLabel}>Address :</Text>
              {shippingAdd.isPrimary && (
                <Text style={styles.primaryTag}>Primary Address</Text>
              )}
            </View>
            <Text style={styles.addressText}>
              {shippingAdd.address1},{" "}
              {shippingAdd.address2 && `${shippingAdd.address2}, `}
              {shippingAdd.city}, {shippingAdd.state}-{shippingAdd.zip}
            </Text>
          </View>
        ) : (
          <Text style={styles.noAddressText}>
            No shipping address selected. Please add or select one.
          </Text>
        )}

       
        {shippingAdd && (
          <TouchableOpacity
            style={styles.checkboxContainer}
            onPress={() => handleCheckboxChange(!isShippingSameAsBilling)}
          >
            <View
              style={[
                styles.checkbox,
                isShippingSameAsBilling
                  ? styles.checkboxSelected
                  : styles.checkboxUnselected,
              ]}
            >
              {isShippingSameAsBilling && (
                <Ionicons name="checkmark" size={18} color="white" />
              )}
            </View>
            <Text style={styles.checkboxLabel}>
              Shipping address is the same as billing address
            </Text>
          </TouchableOpacity>
        )}

        {billingAdd && !isShippingSameAsBilling && (
          <>
            <Text style={styles.sectionTitle}>Billing Address</Text>
            <View style={styles.addressCard}>
              <View style={styles.addressHeader}>
                <Text style={styles.addressFullName}>
                  {billingAdd.fullName}
                </Text>
                {billingAdd.isPrimary && (
                  <Text style={styles.primaryTag}>Primary Address</Text>
                )}
              </View>
              <Text style={styles.addressText}>
                {billingAdd.address1},{" "}
                {billingAdd.address2 && `${billingAdd.address2}, `}
                {billingAdd.city}, {billingAdd.state}-{billingAdd.zip}
              </Text>
            </View>
          </>
        )}

        {/* Add Address Button */}
        <TouchableOpacity
          onPress={handleAddAddressClick}
          style={[
            styles.addAddressButton,
            addressCount >= MAX_ADDRESS_COUNT &&
              styles.addAddressButtonDisabled,
          ]}
          disabled={addressCount >= MAX_ADDRESS_COUNT}
        >
          <Ionicons name="add" size={24} color="#000" />
          <Text style={styles.addAddressButtonText}>Add Address</Text>
        </TouchableOpacity>

    
        {availableAddresses.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>
              {isShippingSameAsBilling
                ? "Select Other Address"
                : shippingAdd && !billingAdd
                  ? "Select Billing Address"
                  : !shippingAdd && billingAdd
                    ? "Select Shipping Address"
                    : "Select Other Address"}
            </Text>
            <View style={styles.addressListContainer}>
              {availableAddresses.map((item) => (
                <TouchableOpacity
                  key={item._id}
                  style={styles.addressCard}
                  onPress={() => {
                    let typeToSet: "shipping" | "billing" | "both";
                    if (isShippingSameAsBilling) {
                      typeToSet = "both";
                    } else if (shippingAdd && !billingAdd) {
                      typeToSet = "billing";
                    } else if (!shippingAdd && billingAdd) {
                      typeToSet = "shipping";
                    } else {
                      typeToSet = "shipping";
                    }
                    handleSelectAddress(item, typeToSet);
                  }}
                >
                  <View style={styles.addressContent}>
                    <View style={styles.addressHeader}>
                      <Text style={styles.addressFullName}>
                        {item.fullName}
                      </Text>
                      {item.isPrimary && (
                        <Text style={styles.primaryTag}>Primary Address</Text>
                      )}
                    </View>
                    <Text style={styles.addressText}>
                      {item.address1}, {item.address2 && `${item.address2}, `}
                      {item.city}, {item.state}-{item.zip}
                    </Text>
                  </View>
                  {!item.isPrimary && (
                    <TouchableOpacity
                      onPress={(e) => {
                        e.stopPropagation();
                        triggerDelete(item._id);
                      }}
                      style={styles.removeAddressButton}
                    >
                      <Text style={styles.removeAddressButtonText}>Remove</Text>
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {cartOrders?.priceData ? (
          <View style={styles.priceCartContainer}>
            <PriceCart data={cartOrders.priceData} />
          </View>
        ) : null}

        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={styles.bottomFixedButtonContainer}>
        <TouchableOpacity
          onPress={() =>
            router.push("/(checkout)/payment" as RelativePathString)
          }
          style={[
            styles.continueButton,
            !isAddressAvl && styles.continueButtonDisabled,
          ]}
          disabled={!isAddressAvl}
        >
          <Text style={styles.continueButtonText}>Continue to Payment</Text>
        </TouchableOpacity>
      </View>

      {/* Delete Confirmation Dialog */}
      <CustomDialog
        title="Are You Sure You Want To Remove This Address?"
        open={isDeleteDialogOpen}
        onclose={(open: boolean) => setIsDeleteDialogOpen(open)}
      >
        <ConfirmButton
          handleConfirm={(status) => {
            setIsDeleteDialogOpen(false);
            setConfirmVal(status);
          }}
        />
      </CustomDialog>

      <AddAddressDialog
        open={showAddAddressDialog}
        setOpen={setShowAddAddressDialog}
        type="both"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreenContainer: {
    backgroundColor: "#F5F5F5",
   
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#555",
  },
  noDataText: {
    fontSize: 18,
    color: "#888",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#E40046",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  scrollViewContent: {
    padding: 15,
    paddingBottom: 250,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginTop: 15,
    marginBottom: 10,
  },
  addressCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    position: "relative",
  },
  selectedAddressBorder: {
    borderColor: "#E40046",
    borderWidth: 2,
  },
  addressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  addressLabel: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#333",
  },
  addressFullName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  primaryTag: {
    fontSize: 10,
    fontWeight: "bold",
    backgroundColor: "#000",
    color: "#FFF",
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    textTransform: "uppercase",
  },
  addressText: {
    fontSize: 14,
    color: "#555",
    lineHeight: 20,
  },
  addressContent: {
    flex: 1,
  },
  removeAddressButton: {
    marginTop: 10,
    backgroundColor: "#F5F5F5",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
    alignSelf: "flex-end",
    borderWidth: 1,
    borderColor: "#ccc",
  },
  removeAddressButtonText: {
    color: "#E40046",
    fontSize: 12,
    fontWeight: "600",
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15,
    marginBottom: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  checkboxSelected: {
    backgroundColor: "#E40046",
    borderColor: "#E40046",
  },
  checkboxUnselected: {
    backgroundColor: "#fff",
    borderColor: "#ccc",
  },
  checkboxLabel: {
    fontSize: 15,
    color: "#333",
  },
  addAddressButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginTop: 15,
    borderWidth: 1,
    borderColor: "#ccc",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  addAddressButtonDisabled: {
    opacity: 0.6,
    backgroundColor: "#F0F0F0",
  },
  addAddressButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginLeft: 10,
  },
  priceCartContainer: {
    marginTop: 20,
    marginBottom: 10,
  },
  bottomFixedButtonContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    top: "67%",
    backgroundColor: "#FFF",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 8,
    alignItems: "center",
    zIndex: 10,
  },
  continueButton: {
    backgroundColor: "#E40046",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 25,
    width: "100%",
    alignItems: "center",
  },
  continueButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  continueButtonDisabled: {
    opacity: 0.5,
  },
  noAddressText: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    marginTop: 20,
    padding: 10,
    backgroundColor: "#fff",
    borderRadius: 8,
    marginHorizontal: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  addressListContainer: {},
});
