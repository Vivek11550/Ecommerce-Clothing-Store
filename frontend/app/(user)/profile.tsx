import React, { useEffect, useState } from "react";
import {
  Alert,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import Constants from "expo-constants";
import { router } from "expo-router";

import { RootState } from "@/redux/store";
import { showErrorToast, showSuccessToast } from "@/libs/helper";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { removeUser } from "@/redux/userSlice";

import LoggedInProfile from "@/components/user/userProfile/LoggedInProfile";
import LoggedOutProfile from "@/components/user/userProfile/LoggedOutProfile";
import LoginModal from "@/components/models/LoginModal";
import GradientHeader from "@/components/cutsom-headers/Header";
import { images } from "@/libs/static-assests";

const UserProfilePage: React.FC = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user);

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    setIsLoggedIn(!!user?._id);
  }, [user]);

  const handleLogout = async () => {
    try {
      dispatch(showLoader());
      dispatch(removeUser());
      setIsLoggedIn(false);
      router.push(`/(tabs)`);
      showSuccessToast("Logout Successful");
    } catch (error: unknown) {
      showErrorToast("Failed To Logout");
    } finally {
      dispatch(hideLoader());
    }
  };

  const handleWebsitePress = async () => {
    const websiteUrl = "https://bharathatechno.com/";
    try {
      const supported = await Linking.canOpenURL(websiteUrl);
      if (supported) {
        await Linking.openURL(websiteUrl);
      } else {
        Alert.alert("Error", `Cannot open this website: ${websiteUrl}`);
      }
    } catch (error) {
      Alert.alert("Error", "Something went wrong while opening the website.");
    }
  };

  if (!isClient) return null;

  const appVersion = Constants.expoConfig?.version ?? "1.0.0.(1)";
  const buildNumber =
    Constants.expoConfig?.android?.versionCode ??
    Constants.expoConfig?.ios?.buildNumber ??
    "";

  return (
    <>
      <GradientHeader title="Profile" />
      <ScrollView style={styles.scrollView}>
        <View style={styles.container}>
          {isLoggedIn && user?._id ? (
            <LoggedInProfile user={user} handleLogout={handleLogout} />
          ) : (
            <LoggedOutProfile setModalVisible={setModalVisible} />
          )}
        </View>

        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.bharathaContainer}
            onPress={handleWebsitePress}
          >
            <Text style={styles.poweredByText}>powered by </Text>
            <images.bharathaTechno width={30} height={22} />
          </TouchableOpacity>

          <Text style={styles.appVersionText}>
            app version: {appVersion}
            {buildNumber ? ` (${buildNumber})` : ""}
          </Text>
        </View>

        <LoginModal
          isVisible={modalVisible}
          onClose={() => setModalVisible(false)}
        />
      </ScrollView>
    </>
  );
};

export default UserProfilePage;

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: "white",
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  footer: {
    flexDirection: "column",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 30,
  },
  bharathaContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  poweredByText: {
    color: "black",
    fontSize: 17,
    fontWeight: "bold",
  },
  appVersionText: {
    color: "black",
    fontSize: 10,
    marginTop: 8,
  },
});
