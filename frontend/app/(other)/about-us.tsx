import GradientHeader from "@/components/cutsom-headers/Header";
import { router, Stack } from "expo-router";
import {
  Gem,
  MapPin,
  Ruler,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  Truck,
  Users,
} from "lucide-react-native";
import React, { JSX } from "react";
import {
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const isSmallScreen = width < 768;

const AboutUsScreen = () => {
  const insets = useSafeAreaInsets();

  const CardBox = ({
    icon,
    title,
    text,
  }: {
    icon: JSX.Element;
    title: string;
    text: string;
  }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        {icon}
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardText}>{text}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.safeAreaContainer, { paddingTop: insets.top * -1 }]}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <GradientHeader title={"About us"} />

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          <Text style={styles.heading}>About Us</Text>
          <Text style={styles.paragraph}>
            At <Text style={styles.bold}>Trendy Threads By Riya</Text>, we cater
            to fashion-forward individuals who value quality and style. Our
            diverse collection includes everything from casual wear to elegant
            evening attire. Whether you’re dressing for an Indian wedding or a
            night out with friends, our clothing is crafted to meet your needs
            while making you feel <Text style={styles.bold}>confident</Text> and{" "}
            <Text style={styles.bold}>comfortable</Text>.
          </Text>
        </View>

        <View style={styles.grid}>
          <CardBox
            icon={<Shirt size={40} color="#d6336c" />}
            title="Diverse Styles"
            text="From casual to wedding couture, we have it all."
          />
          <CardBox
            icon={<Sparkles size={40} color="#e03131" />}
            title="Premium Quality"
            text="Designed with high-end fabrics for lasting elegance."
          />
          <CardBox
            icon={<Users size={40} color="#d6336c" />}
            title="Confidence & Comfort"
            text="Feel great, look stunning, and own your style."
          />
        </View>

        <Text style={styles.sectionHeading}>Why Shop With Us?</Text>
        <View style={styles.grid}>
          <CardBox
            icon={<Star size={32} color="#e03131" />}
            title="Exclusive Designs"
            text="Trendy, hand-picked styles that stand out."
          />
          <CardBox
            icon={<Truck size={32} color="#d6336c" />}
            title="Fast Delivery"
            text="Get your favorite outfits quickly at your doorstep."
          />
          <CardBox
            icon={<Tag size={32} color="#d6336c" />}
            title="Best Prices"
            text="Stylish fashion at the most affordable prices."
          />
          <CardBox
            icon={<ShoppingBag size={32} color="#e03131" />}
            title="Secure Shopping"
            text="Safe transactions with multiple payment options."
          />
          <CardBox
            icon={<Ruler size={32} color="#d6336c" />}
            title="Size & Fit"
            text="Find your perfect fit with our accurate size guide and hassle-free exchanges."
          />
          <CardBox
            icon={<Gem size={32} color="#e03131" />}
            title="Limited Editions"
            text="Discover rare, fashion-forward pieces designed for true trendsetters."
          />
        </View>

        <Text style={styles.sectionHeading}>Fashion for Every Occasion</Text>
        <View style={styles.grid}>
          <CardBox
            icon={<></>}
            title="Casual & Streetwear"
            text="Effortlessly stylish, comfortable, and modern."
          />
          <CardBox
            icon={<></>}
            title="Ethnic & Festive Wear"
            text="Modern charm meets traditional elegance."
          />
          <CardBox
            icon={<></>}
            title="Evening & Party Wear"
            text="Turn heads with stunning statement outfits."
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.location}>
            <MapPin size={20} color="#666" /> Pune, India | 🌍 Shop Online
          </Text>
          <TouchableOpacity
            style={styles.shopNowBtn}
            onPress={() => router.push("/(tabs)")}
          >
            <ShoppingBag size={20} color="white" />
            <Text style={styles.shopNowText}>Shop Now</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeAreaContainer: { flex: 1, backgroundColor: "#ffffff" },
  container: {
    padding: 20,
    paddingTop: Platform.OS === "android" ? 40 : 60,
    backgroundColor: "#fff",
  },
  hero: {
    backgroundColor: "#ffe0e9",
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
  },
  heading: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
    marginBottom: 10,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 22,
    color: "#444",
    textAlign: "center",
  },
  bold: {
    fontWeight: "bold",
  },
  sectionHeading: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 40,
    marginBottom: 16,
    textAlign: "center",
    color: "#333",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 16,
  },
  card: {
    width: isSmallScreen ? "100%" : "48%",
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  cardContent: {
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 4,
    textAlign: "center",
    color: "#333",
  },
  cardText: {
    fontSize: 14,
    textAlign: "center",
    color: "#555",
  },
  footer: {
    marginTop: 40,
    alignItems: "center",
  },
  location: {
    fontSize: 16,
    color: "#444",
    marginBottom: 10,
    flexDirection: "row",
  },
  shopNowBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#d6336c",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  shopNowText: {
    color: "#fff",
    fontSize: 16,
    marginLeft: 8,
  },
});

export default AboutUsScreen;
