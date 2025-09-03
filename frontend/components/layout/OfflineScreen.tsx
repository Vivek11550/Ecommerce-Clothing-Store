import { MaterialIcons } from "@expo/vector-icons";
import * as Network from "expo-network";
import React, { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function OfflineScreen() {
  const [checking, setChecking] = useState(false);
  const [stillOffline, setStillOffline] = useState(false);

  const checkConnection = async () => {
    setChecking(true);
    const status = await Network.getNetworkStateAsync();
    const connected = !!status.isConnected && !!status.isInternetReachable;
    setStillOffline(!connected);
    setChecking(false);
  };

  return (
    <View style={styles.container}>
      <MaterialIcons name="wifi-off" size={100} color="#de3047" />
      <Text style={styles.title}>You're Offline</Text>
      <Text style={styles.subtitle}>Please check your internet connection</Text>

      {stillOffline && (
        <Text style={styles.errorText}>
          Still no connection. Try again later.
        </Text>
      )}

      <TouchableOpacity
        style={styles.retryButton}
        onPress={checkConnection}
        disabled={checking}
      >
        {checking ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.retryText}>Retry</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#de3047",
    marginTop: 16,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#555",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#de3047",
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 8,
    marginTop: 10,
  },
  retryText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  errorText: {
    marginTop: 10,
    color: "#de3047",
    fontSize: 14,
  },
});
