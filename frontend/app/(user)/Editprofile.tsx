import { View, StyleSheet, Text } from "react-native";
import React from "react";
import { Stack } from "expo-router";
import ViewProfile from "@/components/user/userProfile/ViewProfile";
import GradientHeader from "@/components/cutsom-headers/Header";

const Editprofile = () => {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <GradientHeader title="Profile" />
      <View
        style={{
          backgroundColor: "white",
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ViewProfile />
      </View>
    </>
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
    fontSize: 20,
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
    fontSize: 18,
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
    fontSize: 16,
    color: "#2c3e50",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#e74c3c",
    marginTop: 20,
    marginBottom: 25,
    justifyContent: "center",
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
    marginLeft: 8,
  },
});
export default Editprofile;
