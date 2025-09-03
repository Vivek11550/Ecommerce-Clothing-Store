import React from "react";
import { StyleSheet, Text, View } from "react-native";
import StarIcon from "./star-small";

interface SmallStarRatingProps {
  rating: number;
  size?: number;
  totalRating?: number;
  style?: object;
}

const SmallStarRating: React.FC<SmallStarRatingProps> = ({
  rating,
  size = 16,
  totalRating,
  style,
}) => {
  const stars = Array.from({ length: 5 });

  return (
    <View style={[styles.container, style]}>
      {stars.map((_, index) => (
        <StarIcon
          key={`star_${index}`}
          width={size}
          height={size}
          fill={index < rating ? "#de3047" : "#de304740"}
        />
      ))}
      {totalRating !== undefined && (
        <Text style={styles.ratingText}>({totalRating})</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    marginLeft: 4,
    color: "#555",
    fontSize: 12,
  },
});

export default SmallStarRating;
