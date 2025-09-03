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

const ShippingPolicyScreen = () => {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView
      style={[styles.safeAreaContainer, { paddingTop: insets.top * -1 }]}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <GradientHeader title={"Shipping Policy"} />
      <ScrollView contentContainerStyle={styles.container}>
        {/* <Text style={styles.title}>Shipping Policy</Text> */}

        <Section
          title="1. Delivery Partner"
          content="We have partnered with Shiprocket, a trusted logistics aggregator, to manage all shipping and delivery services across India. All shipping logistics and actions are handled directly by Shiprocket."
        />

        <Section
          title="2. Delivery Timeline"
          content="Standard delivery time is 4–5 business days from the date of dispatch. Please note that timelines may vary depending on your location and other factors such as regional holidays or natural disruptions."
        />

        <Section
          title="3. Order Tracking"
          content='Once dispatched, you can track your order in real-time via the "View Details" link available in your accounts order page. The tracking service is powered by Shiprocket.'
        />

        <Section
          title="4. Shipping Charges"
          content="A flat shipping fee of ₹100 applies to all orders, unless otherwise specified during promotional offers or campaigns."
        />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Shipping Limitations</Text>
          <View style={styles.list}>
            <Text style={styles.listItem}>
              • Currently, we ship to locations within{" "}
              <Text style={styles.bold}>India only</Text>.
            </Text>
            <Text style={styles.listItem}>
              • We are <Text style={styles.bold}>not responsible</Text> for
              delays caused by:
            </Text>
            <View style={styles.subList}>
              <Text style={styles.listItem}>
                - Incorrect or incomplete shipping addresses
              </Text>
              <Text style={styles.listItem}>
                - Unreachable contact information
              </Text>
              <Text style={styles.listItem}>
                - Natural calamities, strikes, or other force majeure events
              </Text>
            </View>
          </View>
        </View>

        <Section
          title="6. Address Accuracy"
          content="Please verify that your delivery details are correct during checkout. Inaccurate information can lead to delays or failed deliveries. Additional charges may apply for reattempts or redelivery."
        />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. Customer Support</Text>
          <Text style={styles.paragraph}>
            If you have any questions regarding shipping or your order status,
            please contact us:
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

const Section = ({ title, content }: { title: string; content: string }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <Text style={styles.paragraph}>{content}</Text>
  </View>
);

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
  },
  subList: {
    marginLeft: 16,
    marginTop: 4,
  },
  bold: {
    fontWeight: "bold",
  },
  link: {
    fontSize: 14,
    color: "#1e40af",
  },
});

export default ShippingPolicyScreen;
