import { deleteAddress } from "@/libs/apis/api-user";
import { MAX_ADDRESS_COUNT } from "@/libs/constants";
import { getErrorMessage, showErrorToast, showSuccessToast } from "@/libs/helper";
import { RootState } from "@/redux/store";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { updateUser } from "@/redux/userSlice";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import AddAddressDialog from "./UserAddAddressdialog";

const AddressListUser = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user);
  const [showAddModal, setShowAddModal] = useState(false);

  const sortedAddresses = [...(user?.addresses || [])].sort(
    (a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0)
  );

  const handleAddPress = () => {
    if (user?.addresses?.length >= MAX_ADDRESS_COUNT) {
      showErrorToast("Address limit reached. Max allowed is 4.");
    } else {
      setShowAddModal(true);
    }
  };

  const confirmDelete = (addressId: string) => {
    Alert.alert("Delete Address", "Are you sure you want to delete this address?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => handleDelete(addressId) },
    ]);
  };

  const handleDelete = async (addressId: string) => {
    try {
      dispatch(showLoader());
      await deleteAddress({ userId: user._id, addressId });
      dispatch(
        updateUser({
          ...user,
          addresses: user?.addresses?.filter((a) => a._id !== addressId),
        })
      );
      showSuccessToast("Address deleted successfully");
    } catch (e) {
      showErrorToast(getErrorMessage(e as any));
    } finally {
      dispatch(hideLoader());
    }
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.name}>{item.fullName}</Text>
        {item.isPrimary && <Text style={styles.primaryTag}>Primary</Text>}
      </View>
      <Text style={styles.address}>{`${item.address1}, ${item.address2 ? item.address2 + ", " : ""}${item.city}, ${item.state}-${item.zip}`}</Text>
      <Text style={styles.phone}>Phone - {item.phone}</Text>
      {!item.isPrimary && (
        <TouchableOpacity onPress={() => confirmDelete(item._id)}>
          <Text style={styles.removeBtn}>Remove</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {sortedAddresses.length ? (
        <FlatList
          data={sortedAddresses}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
        />
      ) : (
        <Text style={styles.emptyText}>No addresses found!</Text>
      )}

      <TouchableOpacity onPress={handleAddPress} style={styles.addBtn}>
        <Text style={styles.addBtnText}>+ Add New Address</Text>
      </TouchableOpacity>

     <AddAddressDialog open={showAddModal} setOpen={setShowAddModal} />
    </View>
  );
};

export default AddressListUser;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#F9FAFB",
  },
  listContainer: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    borderColor: "#ddd",
    borderWidth: 1,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
  },
  primaryTag: {
    backgroundColor: "black",
    color: "white",
    fontSize: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    overflow: "hidden",
    textTransform: "uppercase",
  },
  address: {
    fontSize: 14,
    color: "#444",
    marginTop: 2,
  },
  phone: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  removeBtn: {
    marginTop: 10,
    color: "white",
    backgroundColor: "black",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    alignSelf: "flex-start",
    fontSize: 12,
  },
  addBtn: {
    marginTop: 10,
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 8,
    borderColor: "#ddd",
    borderWidth: 1,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  addBtnText: {
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
  },
  emptyText: {
    textAlign: "center",
    color: "#999",
    marginVertical: 40,
  },
});
