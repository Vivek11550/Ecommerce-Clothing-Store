import type { RootState } from "@/redux/store";
import React from "react";
import { ActivityIndicator, Modal, StyleSheet, Text, View } from "react-native";
import { useSelector } from "react-redux";

const GlobalLoader: React.FC = () => {
  const loader = useSelector(
    (state: RootState) => (state.ui as unknown as { loader: boolean }).loader
  );

  if (!loader) {
    return null;
  }

  return (
    <Modal
      transparent={true}
      animationType="fade"
      visible={loader}
      statusBarTranslucent={true}
    >
      <View style={styles.overlay}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  loadingText: {
    color: "#fff",
    marginTop: 10,
    fontSize: 16,
  },
});

export default GlobalLoader;
