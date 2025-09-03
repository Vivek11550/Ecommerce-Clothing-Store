import GradientHeader from "@/components/cutsom-headers/Header";
import { Link, Stack } from "expo-router";
import React from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

const LegalPrivacyScreen = () => {
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView
      style={[styles.safeAreaContainer, { paddingTop: insets.top * -1 }]}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <GradientHeader title={"Legal & Privacy"} />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.paragraph}>
          Welcome to <Text style={styles.bold}>Trendy Threads By Riya</Text>. We
          value your privacy and are committed to protecting your personal
          information. This Legal & Privacy page outlines how we collect, use,
          share, and protect your data when you use our app or make a purchase.
        </Text>

        <Section title="What Personal Information We Collect">
          <Bullet text="Contact Information: Name, email, phone number, and shipping address." />
          <Bullet text="Payment Information: Credit card details and billing address (processed securely)." />
          <Bullet text="Account Information: Username and password." />
          <Bullet text="Order History: Purchase details." />
          <Bullet text="Usage Data: IP address, browser, pages visited, etc." />
        </Section>

        <Section title="How We Collect Personal Information">
          <Bullet text="Direct Interactions: Form submissions, emails, and support chats." />
          <Bullet text="Automated Technologies: Cookies and usage tracking." />
        </Section>

        <Section title="Why We Collect Personal Information">
          <Bullet text="To process orders and communicate updates." />
          <Bullet text="To improve app functionality and user experience." />
          <Bullet text="To send optional promotional content." />
        </Section>

        <Section title="Who We Share Your Personal Information With">
          <Bullet text="Service Providers: Payment processors, shipping companies." />
          <Bullet text="Legal Authorities: When required by law." />
        </Section>

        <Section title="Your Rights Over Your Data">
          <Bullet text="Access: Request a copy of your data." />
          <Bullet text="Rectification: Correct inaccurate information." />
          <Bullet text="Erasure: Request deletion under certain conditions." />

          <Text style={styles.paragraph}>
            Contact us at{" "}
            <Link href="mailto:info@trendythreads.co.in" style={styles.link}>
              info@trendythreads.co.in
            </Link>{" "}
            to exercise your rights.
          </Text>
        </Section>

        <Section title="Data Security Measures">
          <Text style={styles.paragraph}>
            We use secure servers and encryption to safeguard your data from
            unauthorized access, loss, or misuse.
          </Text>
        </Section>

        <Section title="Cookies Policy">
          <Text style={styles.paragraph}>
            We use cookies to understand how users interact with our app. You
            can manage your preferences via browser settings.
          </Text>
        </Section>

        <Section title="Changes to This Privacy Policy">
          <Text style={styles.paragraph}>
            Updates will be posted on this screen with the latest effective
            date. Please review it periodically.
          </Text>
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
    marginBottom: 8,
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
  },
});

export default LegalPrivacyScreen;
