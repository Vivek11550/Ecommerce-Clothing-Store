import TTLogo from "@/assets/images/logo-full.svg";
import { getErrorMessage, showErrorToast } from "@/libs/helper";
import { authService } from "@/libs/services/auth-service";
import { SignInUser } from "@/libs/types/auth-types";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { updateUser } from "@/redux/userSlice";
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
import TextField from "../../components/ui/forms/TextField";
import { signInSchema } from "../../libs/schemas/auth";

export default function PasswordSignInScreen() {
  const dispatch = useDispatch();

  const form = useForm<SignInUser>({
    defaultValues: {
      identifier: "",
      password: "",
    },
    resolver: zodResolver(signInSchema),
  });

  const onSubmit: SubmitHandler<SignInUser> = async (data) => {
    dispatch(showLoader());
    try {
      const response = await authService.signin(data);
      if (response?.error) {
        showErrorToast(response.message || "An error occurred during sign-in.");
      } else {
        dispatch(updateUser(response));
        router.push("/profile");
      }
    } catch (error: unknown) {
      showErrorToast(getErrorMessage(error as AxiosError));
    } finally {
      dispatch(hideLoader());
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerContainer}>
        <TTLogo width={150} height={120} />
        <Text style={styles.title}>Welcome back!</Text>
        <Text style={styles.subtitle}>Sign in to your account.</Text>
      </View>

      <View style={styles.card}>
       
        <View style={styles.formContainer}>
          <TextField
            name="identifier"
            placeholder="Enter email or mobile no."
            formControl={form.control}
            label="Email or Mobile Number"
          />
          <TextField
            name="password"
            placeholder="Enter your password"
            inputType="password"
            formControl={form.control}
            label="Password"
          />

          <TouchableOpacity
            onPress={() => router.push("/(auth)/forgot-password")}
            style={styles.forgotPasswordLink}
          >
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={form.handleSubmit(onSubmit)}
            disabled={form.formState.isSubmitting}
          >
            <Text style={styles.buttonText}>
              {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* OR Divider */}
        <View style={styles.orContainer}>
          <View style={styles.divider} />
          <Text style={styles.orText}>OR</Text>
          <View style={styles.divider} />
        </View>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push("/profile")}
        >
          <Text style={styles.secondaryButtonText}>Sign in with OTP</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#FEFEFC",
    alignItems: "center",
    justifyContent: "flex-start",
  paddingTop:30,
    paddingBottom: 200,
    paddingHorizontal: 20,
  },
  headerContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  logoContainer: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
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
  forgotPasswordLink: {
    alignSelf: "flex-end",
    marginTop: -5,
    marginBottom: 25,
  },
  forgotPasswordText: {
    color: "#E40046",
    textDecorationLine: "underline",
    fontSize: 14,
    fontWeight: "600",
  },
  button: {
    backgroundColor: "#E40046",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  buttonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
  },
  orContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 15,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: "#ddd",
  },
  orText: {
    color: "#888",
    marginHorizontal: 15,
    fontSize: 14,
  },
  secondaryButton: {
    backgroundColor: "#fff",
    paddingVertical: 15,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#E40046",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  secondaryButtonText: {
    color: "#E40046",
    fontSize: 17,
    fontWeight: "700",
  },
  signupContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  signupText: {
    fontSize: 14,
    color: "#666",
  },
  signupLink: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#E40046",
    textDecorationLine: "underline",
  },
});
