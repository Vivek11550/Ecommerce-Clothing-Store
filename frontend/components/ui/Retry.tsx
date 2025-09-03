import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const Retry = ({
  title,
  error,
  btnAction,
}: {
  title: string;
  error: string;
  btnAction: () => void;
}) => {
  return (
    <View style={styles.center}>
      <Text style={styles.debugText}>{title}</Text>
      <Text style={styles.errorText}>{error}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={btnAction}>
        <Text style={styles.retryText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );
};

export default Retry;

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    color: "#dc3545",
    marginBottom: 10,
    textAlign: "center",
    fontSize: 16,
  },
  debugText: {
    color: "#666",
    marginBottom: 5,
    textAlign: "center",
    fontSize: 14,
  },
  retryButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: "#007bff",
    borderRadius: 8,
    marginTop: 15,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  retryText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
  },
});
