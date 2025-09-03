import { LucideProps } from "lucide-react-native";
import React, { cloneElement } from "react";
import { StyleSheet, Text, View } from "react-native";

interface ProgressStep {
  icon: React.ReactElement<LucideProps>;
  label: string;
  status: "completed" | "incomplete" | "in-progress";
}

interface Props {
  data: ProgressStep[];
}

const PINK = "#E91E63";
const GRAY = "#D1D5DB";
const ORANGE = "#FB923C";

const statusColor = (status: ProgressStep["status"]) => {
  switch (status) {
    case "completed":
      return PINK;
    case "in-progress":
      return ORANGE;
    default:
      return GRAY;
  }
};

export default function ProgressStepper({ data }: Props) {
  return (
    <View style={styles.verticalContainer}>
      {data.map((step, idx) => {
        const color = statusColor(step.status);
        const icon = cloneElement(step.icon, { color, size: 20 });

        return (
          <View key={`${step.label}-${idx}`} style={styles.stepRow}>
            <View style={{ display: "flex", flexDirection: "row" }}>
              <View style={[styles.iconCircle, { borderColor: color }]}>
                {icon}
              </View>
              <Text style={[styles.stepLabel, { color }]} numberOfLines={1}>
                {step.label}
              </Text>
            </View>

            {idx !== data.length - 1 && <View style={styles.verticalLine} />}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  verticalContainer: {
    paddingVertical: 10,
    marginBottom: 16,
    flexDirection: "column",
    alignItems: "flex-start",
  },
  stepRow: {
    alignItems: "flex-start",
    marginBottom: 16,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  stepLabel: {
    fontSize: 13,
    fontWeight: "600",
    marginLeft: 12,
    alignSelf: "center",
  },
  verticalLine: {
    height: 20,
    width: 2,
    backgroundColor: "#E5E7EB",
    marginVertical: 6,
    marginLeft: 16,
  },
});
