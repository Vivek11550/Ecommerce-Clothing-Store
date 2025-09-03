import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  Dimensions,
} from "react-native";
import Modal from "react-native-modal";
import { images } from "@/libs/static-assests";
import OtpVerificationFormRN from "../../components/auth/OtpVerificationForm";
import PhoneInputForm from "../../components/auth/PhoneInputForm";
import { router } from "expo-router";

const { height: screenHeight } = Dimensions.get("window");

const LoginModal = ({
  isVisible,
  onClose,
}: {
  isVisible: boolean;
  onClose: () => void;
}) => {
  const [otpSent, setOtpSent] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isLoadingGlobal, setIsLoadingGlobal] = useState(false);

  const handleOtpSent = (phone: string) => {
    setPhoneNumber(phone);
    setOtpSent(true);
  };

  const handleOtpVerified = () => {
    onClose();
    setPhoneNumber("");
  };

  const handleGoBackToPhoneInput = () => {
    setOtpSent(false);
    setPhoneNumber("");
  };

  return (
    <Modal
      isVisible={isVisible}
      style={styles.modalContainer}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      backdropTransitionOutTiming={0}
      avoidKeyboard
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollViewContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeButton}
            disabled={isLoadingGlobal}
          >
            <Feather name="x" size={24} color="gray" />
          </TouchableOpacity>

          {otpSent && (
            <TouchableOpacity
              onPress={handleGoBackToPhoneInput}
              style={styles.backButton}
              disabled={isLoadingGlobal}
            >
              <Feather name="arrow-left" size={24} color="gray" />
            </TouchableOpacity>
          )}

          <View style={styles.logo}>
            <images.fullLogoSVG width={180} height={140} />
          </View>

          <Text style={styles.title}>Login to Trendy Threads</Text>

          {!otpSent ? (
            <PhoneInputForm
              onOtpSent={handleOtpSent}
              isLoadingGlobal={isLoadingGlobal}
              setIsLoadingGlobal={setIsLoadingGlobal}
            />
          ) : (
            <OtpVerificationFormRN
              phoneNumber={phoneNumber}
              onOtpVerified={handleOtpVerified}
              isLoadingGlobal={isLoadingGlobal}
              setIsLoadingGlobal={setIsLoadingGlobal}
            />
          )}

          {/* ✅ New Footer Section */}
          <View style={styles.footerContainer}>
            <Text style={styles.footerText}>
              By continuing, you agree to TrendyThreads's
            </Text>
            <View style={styles.linkRow}>
              <TouchableOpacity
                onPress={() => router.push("/(other)/terms-conditions")}
              >
                <Text style={styles.linkText}>Terms of Use</Text>
              </TouchableOpacity>
              <Text style={styles.footerText}> & </Text>
              <TouchableOpacity
                onPress={() => router.push("/(other)/legal-privacy")}
              >
                <Text style={styles.linkText}>Privacy Policy</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => {
              router.push("/(auth)/signin");
              onClose();
            }}
          >
            <Text style={{ color: "#E40046" }}>
              Sign in using Email ID.
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    margin: 0,
    marginTop: "10%",
    justifyContent: "flex-end",
  },
  keyboardView: {
    flex: 1,
    backgroundColor: "#FFECEC",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: "hidden",
  },
  scrollViewContent: {
    minHeight: screenHeight,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  closeButton: {
    position: "absolute",
    right: 20,
    top: 20,
    zIndex: 10,
  },
  backButton: {
    position: "absolute",
    left: 20,
    top: 20,
    zIndex: 10,
  },
  logo: {
    width: 180,
    height: 140,
    resizeMode: "contain",
    marginBottom: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#E40046",
    marginBottom: 10,
  },
  footerContainer: {
    alignItems: "center",
    marginTop: 24,
    marginBottom: 12,
  },
  footerText: {
    fontSize: 12,
    color: "#777",
    textAlign: "center",
  },
  linkText: {
    color: "#E40046",
    fontWeight: "bold",
  },
  linkRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 4,
  },
});

export default LoginModal;
