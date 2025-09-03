import { AntDesign } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface Props {
  label: string;
  value: string[];
  setValue: (val: string[]) => void;
  options: { label: string; value: string }[];
}

const MultiCheckBoxFilter = ({ label, value, setValue, options }: Props) => {
  const toggleOption = (optionValue: string) => {
    if (value.includes(optionValue)) {
      setValue(value.filter((val) => val !== optionValue));
    } else {
      setValue([...value, optionValue]);
    }
  };

  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ fontWeight: "bold", fontSize: 16, marginBottom: 10 }}>
        {label}
      </Text>
      {options.map((option, index) => {
        const selected = value.includes(option.value);
        return (
          <TouchableOpacity
            key={index}
            onPress={() => toggleOption(option.value)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginVertical: 8,
            }}
          >
            <View
              style={{
                width: 20,
                height: 20,
                borderWidth: 1,
                borderColor: "#888",
                justifyContent: "center",
                alignItems: "center",
                marginRight: 10,
              }}
            >
              {selected && <AntDesign name="check" size={14} color="#FF3F6C" />}
            </View>
            <Text>{option.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default MultiCheckBoxFilter;
