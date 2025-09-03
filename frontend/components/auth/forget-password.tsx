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
import { forgotPassword } from "@/libs/apis/api-auth";
import { getErrorMessage, showSuccessToast } from "@/libs/helper";
import { ForgetPassField } from "@/libs/types/auth-types";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import TextField from "../../components/ui/forms/TextField";
import { forgetPassSchema } from "../../libs/schemas/auth";

const FormErrorMsg = ({ error }: { error?: string }) => {
  if (!error) return null;
  return (
    <View style={styles.errorContainer}>
      <Text style={styles.errorText}>{error}</Text>
    </View>
  );
};

export default function ForgetPasswordScreen() {
  const dispatch = useDispatch();

  const form = useForm<ForgetPassField>({
    defaultValues: {
      identifier: "",
    },
    resolver: zodResolver(forgetPassSchema),
  });

  const onSubmit: SubmitHandler<ForgetPassField> = async (data) => {
    dispatch(showLoader());
    try {
      const response = await forgotPassword(data);
      if (response?.error && response?.message) {
        form.setError("root", {
          message: response?.message,
        });
      } else {
        showSuccessToast(
          "If the email/phone is registered, a link has been sent."
        );
        router.push("/(auth)/resetpass");
      }
    } catch (error: unknown) {
      form.setError("root", {
        message: getErrorMessage(error as AxiosError),
      });
    } finally {
      dispatch(hideLoader());
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerContainer}>
        <TTLogo width={150} height={120} />
        <Text style={styles.title}>Recover Account</Text>
        
      </View>

      <View style={styles.card}>
      
        <FormErrorMsg error={form?.formState?.errors?.root?.message} />

        <View style={styles.formContainer}>
          <TextField
            name="identifier"
            
            formControl={form.control}
            label="Email or Mobile Number"
          />

          <TouchableOpacity
            style={styles.button}
            onPress={form.handleSubmit(onSubmit)}
            disabled={form.formState.isSubmitting}
          >
            <Text style={styles.buttonText}>
              {form.formState.isSubmitting ? "Sending..." : "Send link"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.backToLoginContainer}>
          <Text style={styles.backToLoginText}>Remember your password? </Text>
          <TouchableOpacity onPress={() => router.push("/(auth)/signin")}>
            <Text style={styles.backToLoginLink}>Sign in</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => router.push("/(auth)/resetpass")}>
          <Text>reset</Text>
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
    paddingTop: 100,
    paddingBottom: 40,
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
