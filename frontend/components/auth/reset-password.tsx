import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import { router } from "expo-router";
import React from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch } from "react-redux";

import TTLogo from "@/assets/images/logo-full.svg";
import { resetPassword } from "@/libs/apis/api-auth";
import {
  getErrorMessage,
  showErrorToast,
  showSuccessToast,
} from "@/libs/helper";
import { ResetPassField } from "@/libs/types/auth-types";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import TextField from "../../components/ui/forms/TextField";
import { resetPassSchema } from "../../libs/schemas/auth";
import GradientHeader from "../cutsom-headers/Header";

const FormErrorMsg = ({ error }: { error?: string }) => {
  if (!error) return null;
  return (
    <View style={styles.errorContainer}>
      <Text style={styles.errorText}>{error}</Text>
    </View>
  );
};

export default function ResetPasswordScreen() {
  const dispatch = useDispatch();

  const form = useForm<ResetPassField>({
    defaultValues: {
      identifier: "",
      otp: "",
      password: "",
      confirmPassword: "",
    },
    resolver: zodResolver(resetPassSchema),
  });

  const onSubmit: SubmitHandler<ResetPassField> = async (data) => {
    dispatch(showLoader());
    try {
      const response = await resetPassword(data);
      if (response?.error && response?.message) {
        showErrorToast(response.message);
        form.setError("root", {
          message: response?.message,
        });
      } else {
        form.reset();
        showSuccessToast(
          "Password has been reset successfully. Please sign in."
        );
        router.push("/(auth)/signin");
      }
    } catch (error: unknown) {
      showErrorToast(getErrorMessage(error as AxiosError));
      form.setError("root", {
        message: getErrorMessage(error as AxiosError),
      });
    } finally {
      dispatch(hideLoader());
    }
  };

  return (
    <>
    <GradientHeader title={"Password reset"}/>
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerContainer}>
        <TTLogo width={150} height={120} />
        <Text style={styles.title}>Reset Password</Text>
        {/* <Text style={styles.subtitle}>
          Enter the 6-digit OTP sent to your email/phone and set a new password.
        </Text> */}
      </View>

      <View style={styles.card}>
       

        <FormErrorMsg error={form?.formState?.errors?.root?.message} />

        <View style={styles.formContainer}>
          <TextField
            name="identifier"
            placeholder="Enter your email or mobile no."
            formControl={form.control}
            label="Email or Mobile Number"
          />

          <TextField
            name="otp"
            placeholder="Enter OTP"
            formControl={form.control}
            label="OTP"
            keyboardType="number-pad" 
          />

          <TextField
            name="password"
            placeholder="Enter new password"
            inputType="password"
            formControl={form.control}
            label="New Password"
          />
          <Text style={styles.passwordHintText}>At least 8 characters.</Text>

          <TextField
            name="confirmPassword"
            placeholder="Confirm new password"
            inputType="password"
            formControl={form.control}
            label="Confirm New Password"
          />

          <TouchableOpacity
            style={styles.button}
            onPress={form.handleSubmit(onSubmit)}
            disabled={form.formState.isSubmitting}
          >
            <Text style={styles.buttonText}>
              {form.formState.isSubmitting ? "Resetting..." : "Reset Password"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.backToLoginContainer}>
          <Text style={styles.backToLoginText}>Remembered your password? </Text>
          <TouchableOpacity onPress={() => router.replace("/(auth)/signin")}>
            <Text style={styles.backToLoginLink}>Sign in</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#FEFEFC",
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 30,
    paddingBottom:200,
    
    paddingHorizontal: 20,
  },
  headerContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  title: {
    marginTop:10,
    fontSize: 25,
    fontWeight: "800",
    color: "#333",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginTop: 8,
    maxWidth: 350,
  },
  card: {
    width: "100%",
    maxWidth: 450,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 25,
    textAlign: "center",
  },
  formContainer: {
    width: "100%",
  },
  passwordHintText: {
    fontSize: 12,
    color: "#888",
    textAlign: "right",
    marginTop: -10,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#E40046",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 15,
  },
  buttonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
  },
  errorContainer: {
    backgroundColor: "#ffebee",
    padding: 10,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#ef9a9a",
  },
  errorText: {
    color: "#d32f2f",
    fontSize: 14,
    textAlign: "center",
    fontWeight: "600",
  },
  backToLoginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 25,
  },
  backToLoginText: {
    fontSize: 14,
    color: "#666",
  },
  backToLoginLink: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#E40046",
    textDecorationLine: "underline",
  },
});
