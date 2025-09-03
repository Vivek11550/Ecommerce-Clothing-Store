import GradientHeader from "@/components/cutsom-headers/Header";
import { Link, Stack } from "expo-router";
import React from "react";
import {
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const isSmall = width < 768;

const ExchangeRefundPolicyScreen = () => {
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView
      style={[styles.safeAreaContainer, { paddingTop: insets.top * -1 }]}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <GradientHeader title={"Exchange & Refund Policy"} />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Refund Policy</Text>
          <View style={styles.list}>
            <Text style={styles.listItem}>
              • Refunds are <Text style={styles.bold}>not available</Text> once
              the product has been delivered.
            </Text>
            <Text style={styles.listItem}>
              • Refund requests must be submitted{" "}
              <Text style={styles.bold}>prior to product delivery</Text> via the{" "}
              <Link href="/(other)/support">
                <Text style={styles.link}>Support Form</Text>
              </Link>
              .
            </Text>
            <Text style={styles.listItem}>
              • Refunds are handled manually by the administration team and{" "}
              <Text style={styles.bold}>not processed automatically</Text>{" "}
              through the website.
            </Text>
            <Text style={styles.listItem}>
              • Approval of refund requests is at the sole discretion of the
              admin, based on request details and order status.
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Exchange Policy</Text>
          <View style={styles.list}>
            <Text style={styles.listItem}>
              • Exchanges must be requested within{" "}
              <Text style={styles.bold}>3–4 days of delivery</Text>, and only if
              the item is unused, unwashed, and in original condition with tags.
            </Text>
            <Text style={styles.listItem}>
              • Submit exchange requests via the{" "}
              <Link href="/(other)/support">
                <Text style={styles.link}>Support Form</Text>
              </Link>{" "}
              to initiate processing.
            </Text>
            <Text style={styles.listItem}>
              • All exchanges are handled manually by the admin team, subject to
              approval and stock availability.
            </Text>
            <Text style={styles.listItem}>
              • Exchange requests made after the{" "}
              <Text style={styles.bold}>4-day window</Text> will{" "}
              <Text style={styles.bold}>not be accepted</Text>.
            </Text>
            <Text style={styles.listItem}>
              • Exchanges are accepted only for{" "}
              <Text style={styles.bold}>defective products</Text> or if the item
              delivered differs in{" "}
              <Text style={styles.bold}>size, color, or model</Text> from what
              was ordered.
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Contact Us</Text>
          <Text style={styles.paragraph}>
            If you have any questions regarding refunds or exchanges, please
            reach out to our support team:
          </Text>
          <View style={{ marginTop: 8 }}>
            <Link href="/(other)/support">
              <Text style={styles.link}>• Support Form</Text>
            </Link>
            <Text style={styles.listItem}>
              • <Text style={styles.bold}>Support Hours:</Text> Monday to
              Friday, 10:00 AM – 6:00 PM IST
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeAreaContainer: { flex: 1, backgroundColor: "#ffffff" },
  container: {
    padding: 20,
    paddingTop: Platform.OS === "android" ? 30 : 45,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: isSmall ? 24 : 30,
    fontWeight: "bold",
    color: "#111",
    textAlign: "center",
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: isSmall ? 16 : 18,
    fontWeight: "600",
    marginBottom: 8,
    color: "#222",
  },
  paragraph: {
    fontSize: isSmall ? 14 : 16,
    lineHeight: 22,
    color: "#444",
  },
  list: {
    marginTop: 4,
  },
  listItem: {
    fontSize: 14,
    color: "#444",
    lineHeight: 20,
    marginBottom: 6,
  },
  bold: {
    fontWeight: "bold",
  },
  link: {
    fontSize: 14,
    color: "#1e40af",
  },
});

export default ExchangeRefundPolicyScreen;
