import { FontAwesome } from "@expo/vector-icons";
import React from "react";
import { Control, Controller } from "react-hook-form";
import { StyleSheet, TouchableOpacity, View } from "react-native";

type Props = {
  name: string;
  control: Control<any>;
  size?: number;
};

const StarRating: React.FC<Props> = ({ name, control, size = 32 }) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value = 0, onChange } }) => (
        <View style={styles.container}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => onChange(star)}>
              <FontAwesome
                name={star <= value ? "star" : "star-o"}
                size={size}
                color="#E40046"
                style={styles.star}
              />
            </TouchableOpacity>
          ))}
        </View>
      )}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 12,
  },
  star: {
    marginHorizontal: 4,
  },
});

export default StarRating;
