import { PRODUCT_SORT_OPTIONS } from "@/libs/constants";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Modal from "react-native-modal";
import { SortModalProps } from "../../libs/types/filter-types";
import styles from "../filters/styles";

const SortModal: React.FC<SortModalProps> = ({
  visible,
  onClose,
  onApply,
  appliedSort,
}) => {
  const handleOptionSelect = (option: string) => {
    onApply(option);
    onClose();
  };

  const handleClearSort = () => {
    onApply(null);
    onClose();
  };

  return (
    <Modal
      isVisible={visible}
      style={styles.modalContainer}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      backdropTransitionOutTiming={0}
    >
      <View style={localStyles.container}>
        <View style={localStyles.modalContentContainer}>
          <View style={localStyles.header}>
            <Text style={localStyles.title}>SORT BY</Text>
            <TouchableOpacity
              onPress={handleClearSort}
              style={localStyles.clearTextButton}
            >
              <Text style={localStyles.clearText}>Clear</Text>
            </TouchableOpacity>
          </View>

          <View style={localStyles.optionsContainer}>
            {PRODUCT_SORT_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.label}
                style={localStyles.optionItem}
                onPress={() => handleOptionSelect(option.value)}
              >
                <Text
                  style={[
                    localStyles.optionText,
                    appliedSort === option.value &&
                      localStyles.selectedOptionText,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const localStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContentContainer: {
    backgroundColor: "#fff",
    width: "100%",
    height: "60%",
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
  },
  clearTextButton: {
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  clearText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FF3F6C",
  },
  optionsContainer: {
    flex: 1,
  },
  optionItem: {
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  optionText: {
    fontSize: 16,
    color: "#333",
  },
  selectedOptionText: {
    color: "red",
    fontWeight: "bold",
    fontSize: 16 * 1.1,
  },
});

export default SortModal;
