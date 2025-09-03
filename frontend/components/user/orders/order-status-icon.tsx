import { ORDER_STATUS } from "@/libs/constants";
import { capitalize } from "@/libs/helper";
import {
  BadgeCheck,
  CalendarCheck2,
  CircleSlash,
  PackageIcon,
  PackageOpen,
  RefreshCw,
  Send,
  Truck,
} from "lucide-react-native";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

const OrderStatusIcon = ({ status }: { status: string }) => {
  let icon = null;
  let color = "#FB923C";
  let label = capitalize(status);

  switch (status) {
    case ORDER_STATUS.NEW:
    case ORDER_STATUS.ORDERED:
      icon = <PackageIcon color={color} size={20} style={styles.icon} />;
      label = capitalize(ORDER_STATUS.NEW);
      break;
    case ORDER_STATUS.AWB_ASSIGNED:
      icon = <BadgeCheck color={color} size={20} style={styles.icon} />;
      break;
    case ORDER_STATUS.PICKUP_SCHEDULED:
      icon = <CalendarCheck2 color={color} size={20} style={styles.icon} />;
      break;
    case ORDER_STATUS.SHIPPED:
      icon = <Send color={color} size={20} style={styles.icon} />;
      break;
    case ORDER_STATUS.OUT_FOR_DELIVERY:
      icon = <Truck color={color} size={20} style={styles.icon} />;
      break;
    case ORDER_STATUS.DELIVERED:
      color = "#15803D"; // green
      icon = <PackageOpen color={color} size={20} style={styles.icon} />;
      break;
    case ORDER_STATUS.CANCELED:
      color = "#F87171"; // red
      icon = <CircleSlash color={color} size={20} style={styles.icon} />;
      break;
    case ORDER_STATUS.REFUNDED:
      color = "#34D399"; // light green
      icon = <RefreshCw color={color} size={20} style={styles.icon} />;
      break;
    default:
      return null;
  }

  return (
    <View style={styles.container}>
      {icon}
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
};

export default OrderStatusIcon;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    textAlignVertical: "center",
    marginBottom: 4,
  },
  icon: {
    marginRight: 8,
  },
  text: {
    fontSize: 16,
    fontWeight: "600",
    textAlignVertical: "center",
  },
});
