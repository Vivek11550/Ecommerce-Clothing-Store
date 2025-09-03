import { icons } from "@/libs/static-assests";
import React from "react";
import { ViewStyle } from "react-native";

interface SmallStarIconProps {
  width?: number;
  height?: number;
  fill?: string;
  style?: ViewStyle;
}

const SmallStarIcon: React.FC<SmallStarIconProps> = ({
  width = 16,
  height = 16,
  fill = "#000000",
  style,
}) => {
  return (
    <icons.smallStar width={width} height={height} color={fill} style={style} />
  );
};

export default SmallStarIcon;
