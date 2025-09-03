import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const QuantitySelect = ({
  quantity,
  onChangeQuantity,
  maxCount,
}: {
  quantity: number;
  onChangeQuantity: (val: number) => void;
  maxCount: number | null;
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedQuantity, setSelectedQuantity] = useState(quantity);

  const handleSelect = (qty: number) => {
    setSelectedQuantity(qty);
    onChangeQuantity(qty);
    setModalVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        style={styles.quantitySelectTrigger}
        onPress={() => {
          setModalVisible(true);
        }}
      >
        <Text>{selectedQuantity.toString()}</Text>
        <Ionicons name="chevron-down" size={16} color="#666" />
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPressOut={() => setModalVisible(false)}
        >
          <View style={styles.centeredContainer}>
            <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
              {maxCount ? (
                <FlatList
                  data={Array.from({ length: maxCount }, (_, i) => i + 1)}
                  keyExtractor={(item) => item.toString()}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.option}
                      onPress={() => handleSelect(item)}
                    >
                      <Text style={styles.optionText}>{item}</Text>
                    </TouchableOpacity>
                  )}
                />
              ) : null}
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  quantitySelectTrigger: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    backgroundColor: "#f9f9f9",
    gap: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  centeredContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    height: 400,
    width: "85%",
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    elevation: 5,
  },
  option: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  optionText: {
    fontSize: 16,
    color: "#333",
  },
});

export default QuantitySelect;
