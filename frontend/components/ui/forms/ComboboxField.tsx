import { Check, ChevronDown } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Control, useController, UseFormReturn } from "react-hook-form";
import {
  Dimensions,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const screenWidth = Dimensions.get("window").width;
const screenHeight = Dimensions.get("window").height;

interface ComboboxOption {
  label: string;
  value: string;
}

interface ComboboxFieldProps {
  name: string;
  label: string;
  placeholder: string;
  options: ComboboxOption[];
  formControl: Control<any>;
  form: UseFormReturn<any>;
  modal?: boolean;
}

export default function ComboboxField({
  name,
  label,
  placeholder,
  options,
  formControl,
  form,
  modal = false,
}: ComboboxFieldProps) {
  const {
    field: { onChange, onBlur, value },
    fieldState: { error },
  } = useController({
    name,
    control: formControl,
    defaultValue: "",
  });

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredOptions, setFilteredOptions] =
    useState<ComboboxOption[]>(options);

  useEffect(() => {
    setFilteredOptions(
      options.filter((option) =>
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [options, searchTerm]);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    onBlur();
    setIsModalVisible(false);
    setSearchTerm("");

    if (name === "state") {
      form.setValue("city", "");
      form.clearErrors("city"); // Clear any city errors
    }
  };

  const renderItem = ({ item }: { item: ComboboxOption }) => (
    <TouchableOpacity
      style={styles.optionItem}
      onPress={() => handleSelect(item.value)}
    >
      <Text style={styles.optionText}>{item.label}</Text>
      {value === item.value && (
        <Check size={20} color="#E40046" style={styles.selectedIcon} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[styles.input, error && styles.inputError]}
        onPress={() => setIsModalVisible(true)}
      >
        <Text style={value ? styles.selectedValue : styles.placeholderText}>
          {value || placeholder}
        </Text>
        <ChevronDown size={20} color="#666" />
      </TouchableOpacity>
      {error && <Text style={styles.errorText}>{error.message}</Text>}

      <Modal
        visible={isModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TextInput
                style={styles.searchBar}
                placeholder={`Search ${label}...`}
                value={searchTerm}
                onChangeText={setSearchTerm}
                placeholderTextColor="#999"
              />
              <TouchableOpacity
                onPress={() => setIsModalVisible(false)}
                style={styles.closeModalButton}
              >
                <Text style={styles.closeModalButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={filteredOptions}
              keyExtractor={(item) => item.value}
              renderItem={renderItem}
              style={styles.optionsList}
              ListEmptyComponent={() => (
                <Text style={styles.emptyListText}>No options found.</Text>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 15,
    flex: 1, // Allows it to sit side-by-side in a grid
  },
  label: {
    fontSize: 14,
    color: "#333",
    marginBottom: 5,
    fontWeight: "500",
  },
  input: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#FFF",
    height: 44, // Consistent height with TextField
  },
  inputError: {
    borderColor: "#EF4444",
  },
  placeholderText: {
    color: "#999",
    fontSize: 16,
  },
  selectedValue: {
    color: "#333",
    fontSize: 16,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    width: screenWidth * 0.9,
    maxHeight: screenHeight * 0.7,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
    padding: 15,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    paddingBottom: 10,
  },
  searchBar: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 16,
    marginRight: 10,
  },
  closeModalButton: {
    padding: 8,
    backgroundColor: "#E40046",
    borderRadius: 5,
  },
  closeModalButtonText: {
    color: "#FFF",
    fontWeight: "bold",
  },
  optionsList: {
    // Styles for the FlatList itself
  },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 5,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  optionText: {
    fontSize: 16,
    color: "#333",
  },
  selectedIcon: {
    marginLeft: 10,
  },
  emptyListText: {
    textAlign: "center",
    marginTop: 20,
    color: "#888",
    fontSize: 14,
  },
});
