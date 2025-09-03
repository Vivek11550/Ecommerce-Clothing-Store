import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LogOut, ChevronRight } from "lucide-react-native";
import { RelativePathString, router } from "expo-router";
import { FOOTER_LINKS } from "@/libs/constants";

interface LoggedInProfileProps {
  user: { first_name: string; last_name: string; email: string; phone: string };
  handleLogout: () => void;
}

const LoggedInProfile: React.FC<LoggedInProfileProps> = ({
  user,
  handleLogout,
}) => {
  return (
    <View>
      <View style={styles.card}>
        <View style={styles.profileContainer}>
          <View style={styles.profileCircle}>
            <Text style={styles.profileLetter}>
              {user.first_name.charAt(0)}
            </Text>
          </View>
          <View>
            <Text style={styles.profileName}>{user.first_name}{user.last_name}</Text>
            <Text style={styles.profileEmail}>{user.email}</Text>
          </View>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.label}>Phone:</Text>
          <Text style={styles.infoText}>{user.phone}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>My Account</Text>
        <TouchableOpacity
          style={styles.listItem}
          onPress={() => router.push("/(user)/Editprofile")}
        >
          <Text style={styles.listItemText}>Profile</Text>
          <ChevronRight size={18} color="#7f8c8d" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.listItem}
          onPress={() => router.push("/orders")}
        >
          <Text style={styles.listItemText}>My Orders</Text>
          <ChevronRight size={18} color="#7f8c8d" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.listItem}
          onPress={() => router.push("/(tabs)/cart")}
        >
          <Text style={styles.listItemText}>Carts</Text>
          <ChevronRight size={18} color="#7f8c8d" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.listItem}
          onPress={() => router.push("/(tabs)/wishlist")}
        >
          <Text style={styles.listItemText}>Wishlist</Text>
          <ChevronRight size={18} color="#7f8c8d" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.listItem}
          onPress={() => router.push("/(user)/addresses")}
        >
          <Text style={styles.listItemText}>Addresses</Text>
          <ChevronRight size={18} color="#7f8c8d" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.listItem}
          onPress={() => router.push("/contact-us")}
        >
          <Text style={styles.listItemText}>Contact us</Text>
          <ChevronRight size={18} color="#7f8c8d" />
        </TouchableOpacity>
      </View>

      <View style={styles.accountCard}>
        {FOOTER_LINKS.map((item) => (
          <TouchableOpacity
            key={item.label}
            style={styles.accountItem}
            onPress={() => router.push(item.value as RelativePathString)}
          >
            <Text style={styles.footerLinkText}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout Button */}
      <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
        <LogOut size={18} color="#fff" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 16,
  },
  profileContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  profileCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FDF2EF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  profileLetter: {
    fontSize: 32,
    fontWeight: "bold",
    color: "grey",
  },
  profileName: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#2c3e50",
  },
  profileEmail: {
    fontSize: 12,
    color: "#7f8c8d",
  },
  userInfo: {
    marginTop: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#7f8c8d",
  },
  infoText: {
    fontSize: 14,
    color: "#2c3e50",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 12,
  },
  listItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  listItemText: {
    fontSize: 14,
    color: "#2c3e50",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#e74c3c",
    marginBottom: 25,
    justifyContent: "center",
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
    marginLeft: 8,
  },
  accountCard: {
    backgroundColor:"white",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginBottom: 15,
  },
  accountItem: {

  },
  footerLinkText: {
    fontSize: 12,
    color:"grey",
    padding:5
  
  },
});

export default LoggedInProfile;
