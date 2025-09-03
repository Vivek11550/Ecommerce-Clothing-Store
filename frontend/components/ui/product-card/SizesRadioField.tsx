import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { VariantType } from "../../../libs/types/common-types";

type Props = {
  sizes: VariantType[];
  value: string;
  onChange: (size: string) => void;
};

export default function SizesRadioField({ sizes, value, onChange }: Props) {
  return (
    <View style={styles.wrapper}>
      {sizes?.map((item) => {
        const isSelected = item.value === value;
        return (
          <TouchableOpacity
            key={item.value}
            style={[styles.sizeBox, isSelected && styles.selectedBox]}
            onPress={() => onChange(item.value)}
          >
            <Text style={[styles.label, isSelected && styles.selectedLabel]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  sizeBox: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 10,
    marginBottom: 10,
  },
  selectedBox: {
    backgroundColor: "#d32f2f",
    borderColor: "#d32f2f",
  },
  label: {
    fontSize: 14,
    color: "#333",
    textAlign: "center",
  },
  selectedLabel: {
    color: "#fff",
    fontWeight: "bold",
  },
});
