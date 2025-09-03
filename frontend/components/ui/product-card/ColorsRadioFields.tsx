import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { VariantType } from "../../../libs/types/common-types";

type Props = {
  colors: VariantType[];
  value: string;
  onChange: (color: string) => void;
};

export default function ColorsRadioFields({ colors, value, onChange }: Props) {
  return (
    <View style={styles.wrapper}>
      {colors?.map((item) => {
        const isSelected = item.value === value;
        return (
          <TouchableOpacity
            key={item.value}
            style={[styles.colorOption]}
            onPress={() => onChange(item.value)}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.colorCircle,
                {
                  backgroundColor:
                    item.value === "multi"
                      ? "transparent"
                      : item.value.toLowerCase(),
                },
                isSelected && styles.selected,
              ]}
            >
              {item.value === "multi" && (
                <View style={styles.multiStripeWrapper}>
                  <View style={[styles.stripe, { backgroundColor: "red" }]} />
                  <View style={[styles.stripe, { backgroundColor: "blue" }]} />
                  <View style={[styles.stripe, { backgroundColor: "green" }]} />
                </View>
              )}
            </View>
            <Text style={styles.label}>{item.label}</Text>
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
  colorOption: {
    alignItems: "center",
    marginRight: 12,
  },
  colorCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderColor: "#ccc",
    marginBottom: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  selected: {
    borderColor: "#d32f2f",
    borderWidth: 2,
  },
  label: {
    fontSize: 12,
    color: "#333",
  },
  multiStripeWrapper: {
    flexDirection: "row",
    width: 28,
    height: 28,
    overflow: "hidden",
    borderRadius: 14,
  },
  stripe: {
    flex: 1,
  },
});
