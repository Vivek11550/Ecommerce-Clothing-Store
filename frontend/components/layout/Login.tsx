import type { RootState } from "@/redux/store";
import { closeLoginModel } from "@/redux/uiSlice";
import React from "react";
import { Platform, SafeAreaView, ScrollView, StyleSheet } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import LoginModal from "../models/LoginModal";

const Login: React.FC = () => {
  const dispatch = useDispatch();
  const isloginModelOpen = useSelector(
    (state: RootState) =>
      (state.ui as unknown as { loginModelOpen: boolean }).loginModelOpen
  );

  if (!isloginModelOpen) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.scrollView}>
        <LoginModal
          isVisible={isloginModelOpen}
          onClose={() => dispatch(closeLoginModel())}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? 25 : 0,
    backgroundColor: "#f8f9fa",
  },
  scrollView: {
    flex: 1,
  },
});

export default Login;
