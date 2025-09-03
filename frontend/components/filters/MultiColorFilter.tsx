import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface Option {
  label: string;
  value: string;
  colorCode: string;
  disable?: boolean;
}

interface Props {
  label: string;
  value: string[];
  setValue: (val: string[]) => void;
  options: Option[];
  showMulti?: boolean;
}

const MultiColorFilter = ({
  label,
  value,
  setValue,
  options,
  showMulti = true,
}: Props) => {
  const reset = () => setValue([]);

  const extendedOptions: Option[] = showMulti
    ? [
        { label: "Multi", value: "multi", colorCode: "" },
        ...options,
        { label: "Other", value: "other", colorCode: "#d3d3d3" },
      ]
    : options;

  const toggleOption = (optionLabel: string) => {
    const normalized = optionLabel.toLowerCase();
    if (value.includes(normalized)) {
      setValue(value.filter((val) => val !== normalized));
    } else {
      setValue([...value, normalized]);
    }
  };

  return (
    <View style={{ marginBottom: 20 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          marginBottom: 10,
        }}
      >
        <Text style={{ fontWeight: "bold", fontSize: 16 }}>{label}</Text>
        <TouchableOpacity onPress={reset}>
          <Text style={{ color: "#FF3F6C", fontSize: 14 }}>Clear</Text>
        </TouchableOpacity>
      </View>

      <View style={{ flexDirection: "column", gap: 6 }}>
        {extendedOptions.map((option, index) => {
          const normalizedLabel = option.label.toLowerCase();
          const selected = value.includes(normalizedLabel);
          return (
            <TouchableOpacity
              key={index}
              onPress={() => !option.disable && toggleOption(option.label)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginVertical: 4,
                opacity: option.disable ? 0.4 : 1,
              }}
            >
              <View
                style={{
                  backgroundColor: option.colorCode,
                  width: 24,
                  height: 24,
                  borderRadius: 12,
                  borderWidth: selected ? 2 : 1,
                  borderColor: selected ? "#FF3F6C" : "#ccc",
                  marginRight: 10,
                }}
              />
              <Text style={{ fontSize: 14, textTransform: "capitalize" }}>
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default MultiColorFilter;
