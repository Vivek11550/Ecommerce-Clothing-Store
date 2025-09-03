import MultiSlider from "@ptomasroos/react-native-multi-slider";
import React from "react";
import { Text, useWindowDimensions, View } from "react-native";

interface Props {
  label: string;
  value: number[];
  setValue: (val: number[]) => void;
  min: number;
  max: number;
  prefix?: string;
}

const RangeSliderFilter = ({
  label,
  value,
  setValue,
  min,
  max,
  prefix = "",
}: Props) => {
  const { width } = useWindowDimensions();

  return (
    <View style={{ marginBottom: 20, paddingHorizontal: 16 }}>
      <Text style={{ fontWeight: "bold", fontSize: 16, marginBottom: 10 }}>
        {label}
      </Text>

      <View style={{ alignItems: "center" }}>
        <MultiSlider
          values={value.length ? value : [min, max]}
          min={min}
          max={max}
          onValuesChange={(vals) => setValue(vals)}
          sliderLength={width * 0.4}
          selectedStyle={{ backgroundColor: "#FF3F6C" }}
          markerStyle={{ backgroundColor: "#FF3F6C" }}
        />
      </View>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          marginTop: 5,
        }}
      >
        <Text>
          {prefix}
          {value[0] ?? min}
        </Text>
        <Text>
          {prefix}
          {value[1] ?? max}
        </Text>
      </View>
    </View>
  );
};

export default RangeSliderFilter;
