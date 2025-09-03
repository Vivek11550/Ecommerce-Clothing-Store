import { FOOTER_LINKS, USER_ROUTES } from "@/libs/constants";
import { LoggedOutProfileProps } from "@/libs/types/user-types";
import { RelativePathString, useRouter } from "expo-router";
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";

const LoggedOutProfile: React.FC<LoggedOutProfileProps> = ({
  setModalVisible,
}) => {
  const router = useRouter();

  return (
    <ScrollView
      style={styles.scrollContainer}
      contentContainerStyle={styles.scrollViewContent}
    >
      <View style={styles.container}>
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <View style={styles.userCard}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>G</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>Guest User</Text>
              <Text style={styles.userEmail}>Not logged in</Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.accountCard}>
          <Text style={styles.sectionTitle}>My Account</Text>
          {USER_ROUTES.map((item, i) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.accountItem,
                i !== USER_ROUTES.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: "#e0e0e0",
                },
              ]}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.accountText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View>
          {FOOTER_LINKS.map((item) => (
            <TouchableOpacity
              key={item.label}
              onPress={() => router.push(item.value as RelativePathString)}
            >
              <Text style={styles.footerLinkText}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={styles.loginSignupButton}
          activeOpacity={0.9}
        >
          <Text style={styles.loginSignupButtonText}>Login / Signup</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: "space-between",
  },
  container: {
    padding: 16,
    paddingBottom: 40,
    backgroundColor: "#fff",
  },
  userCard: {
    flexDirection: "row",
    backgroundColor: "#f5f6fa",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarCircle: {
    backgroundColor: "#dcdde1",
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2c3e50",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2c3e50",
  },
  userEmail: {
    fontSize: 14,
    color: "#7f8c8d",
  },
  userPhone: {
    fontSize: 14,
    color: "#7f8c8d",
  },
  accountCard: {
    backgroundColor: "#f5f6fa",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 10,
    color: "#2c3e50",
  },
  accountItem: {
    paddingVertical: 12,
  },
  accountText: {
    fontSize: 15,
    color: "#7f8c8d",
  },
  footerLinkText: {
    fontSize: 12,
    color: "grey",
    padding: 5,
  },
  loginSignupButton: {
    backgroundColor: "#F83758",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
  loginSignupButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    marginTop: 30,
    alignItems: "center",
  },
  footerText: {
    fontSize: 13,
    color: "#7f8c8d",
  },
  footerVersion: {
    fontSize: 12,
    color: "#bdc3c7",
    marginTop: 2,
  },
});

export default LoggedOutProfile;
