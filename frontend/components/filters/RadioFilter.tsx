import { Entypo } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface Props {
  label: string;
  value: string;
  setValue: (val: string) => void;
  options: { label: string; value: string }[];
}

const RadioFilter = ({ label, value, setValue, options }: Props) => {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ fontWeight: "bold", fontSize: 16, marginBottom: 10 }}>
        {label}
      </Text>
      {options.map((option, index) => (
        <TouchableOpacity
          key={index}
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginVertical: 8,
          }}
          onPress={() => setValue(option.value)}
        >
          <View
            style={{
              width: 20,
              height: 20,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: "#888",
              justifyContent: "center",
              alignItems: "center",
              marginRight: 10,
            }}
          >
            {value === option.value && (
              <Entypo name="dot-single" size={18} color="#FF3F6C" />
            )}
          </View>
          <Text>{option.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default RadioFilter;
