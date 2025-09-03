import GradientHeader from "@/components/cutsom-headers/Header";
import { Link, Stack } from "expo-router";
import React from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

const TermsConditionScreen = () => {
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView
      style={[styles.safeAreaContainer, { paddingTop: insets.top * -1 }]}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <GradientHeader title={"Terms & Conditions"} />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.paragraph}>
          Welcome to <Text style={styles.bold}>Trendy Threads By Riya</Text>. By
          accessing or using our app, you acknowledge that you have read,
          understood, and agreed to be bound by the following Terms and
          Conditions. Promotional offers and benefits are accessible only if you
          accept these terms in full.
        </Text>

        <Section title="1. Acceptance of Terms">
          <Text style={styles.paragraph}>
            By using this app and availing any services or offers, you agree to
            comply with and be legally bound by these Terms and Conditions. We
            reserve the right to modify or remove parts of these terms or offers
            at any time without prior notice.
          </Text>
        </Section>

        <Section title="2. Products and Orders">
          <Bullet text="We strive to ensure accurate product descriptions, pricing, and availability." />
          <Bullet text="Orders may be canceled, modified, or refused due to errors or stock issues." />
          <Bullet text="All orders depend on stock availability and successful payment confirmation." />
        </Section>

        <Section title="3. Payment Terms">
          <Bullet text="All payments are securely processed via Razorpay." />
          <Bullet text="Supported methods include credit/debit cards, UPI, net banking, and wallets." />
          <Bullet text="We do not handle payment data directly and are not responsible for transaction failures." />
        </Section>

        <Section title="4. Shipping and Delivery">
          <Bullet text="Delivery services are managed by Shiprocket." />
          <Bullet text="Timelines may vary based on location and external conditions." />
          <Bullet text='Users can track orders via the "View Details" link on their order page.' />
          <Bullet text="A flat ₹100 shipping fee applies to all orders unless specified otherwise." />
        </Section>

        <Section title="5. Offers and Promotions">
          <Bullet text="All offers are subject to change or withdrawal without notice." />
          <Bullet text="We may restrict access for users suspected of abuse." />
          <Bullet text="Participation in offers is voluntary and not combinable unless specified." />
        </Section>

        <Section title="6. Intellectual Property">
          <Text style={styles.paragraph}>
            All content including images, branding, and design is owned by
            Trendy Threads By Riya. Unauthorized reproduction or distribution is
            prohibited.
          </Text>
        </Section>

        <Section title="7. Limitation of Liability">
          <Text style={styles.paragraph}>
            We are not liable for any indirect or consequential damages from use
            of our app or products. We do not guarantee uninterrupted or
            error-free service.
          </Text>
        </Section>

        <Section title="8. Privacy and Data Usage">
          <View style={styles.inlineRow}>
            <Text style={styles.paragraph}>
              By using our services, you consent to data collection as outlined
              in our{" "}
            </Text>
            <Link href="/(other)/legal-privacy" style={styles.link}>
              Privacy Policy.
            </Link>
            <Text>
              Personal data may be used for order processing, support, and
              delivery.
            </Text>
          </View>
        </Section>

        <Section title="9. Changes to Terms">
          <Text style={styles.paragraph}>
            We may revise these Terms at any time without notice. Please review
            this page regularly to stay updated.
          </Text>
        </Section>

        <Section title="10. Governing Law">
          <Text style={styles.paragraph}>
            These Terms are governed by Indian law. All legal disputes shall be
            settled in courts located in Maharashtra.
          </Text>
        </Section>

        <Section title="11. Contact Us">
          <View style={styles.inlineRow}>
            <Text style={styles.paragraph}>
              For questions or support, contact us at:{" "}
            </Text>
            <Link href="/(other)/support" style={styles.link}>
              Support Form
            </Link>
          </View>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
};

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const Bullet = ({ text }: { text: string }) => (
  <View style={styles.bulletContainer}>
    <Text style={styles.bulletPoint}>•</Text>
    <Text style={styles.bulletText}>{text}</Text>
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
    fontSize: 26,
    fontWeight: "bold",
    color: "#111",
    textAlign: "center",
    marginBottom: 24,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#222",
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 15,
    color: "#444",
    lineHeight: 22,
  },
  bulletContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  bulletPoint: {
    fontSize: 18,
    lineHeight: 22,
    marginRight: 8,
    color: "#444",
  },
  bulletText: {
    flex: 1,
    fontSize: 15,
    color: "#444",
    lineHeight: 22,
  },
  bold: {
    fontWeight: "bold",
  },
  link: {
    color: "#007aff",
    textDecorationLine: "underline",
    padding: 0,
    margin: 0,
  },
  inlineRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    marginBottom: 20,
  },
});

export default TermsConditionScreen;
