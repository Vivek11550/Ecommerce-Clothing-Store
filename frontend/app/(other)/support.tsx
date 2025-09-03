import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import RNPickerSelect from "react-native-picker-select";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { useDispatch } from "react-redux";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";

import TextField from "@/components/ui/forms/TextField";
import GradientHeader from "@/components/cutsom-headers/Header";
import { addSupport } from "@/libs/apis/api-user";
import {
  getErrorMessage,
  showErrorToast,
  showSuccessToast,
} from "@/libs/helper";
import { supportschema } from "@/libs/schemas/user";
import { SupportType } from "@/libs/types/user-types";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { issueOptions } from "@/libs/constants";

const SupportScreen = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { control, handleSubmit, reset } = useForm<SupportType>({
    defaultValues: {
      issue: "", 
      orderId: "",
      tnxID: "",
      description: "",
      phone: "",
      email: "",
    },
    resolver: zodResolver(supportschema),
  });

  const onSubmit: SubmitHandler<SupportType> = async (values) => {
    try {
      dispatch(showLoader());
      await addSupport(values);
      reset();
      dispatch(hideLoader());
      showSuccessToast(
        "Your support request has been submitted successfully! Our team will get back to you soon."
      );
      router.push("/(tabs)");
    } catch (error) {
      dispatch(hideLoader());
      showErrorToast(getErrorMessage(error as AxiosError));
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeAreaContainer, { paddingTop: insets.top * -1 }]}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <GradientHeader title="Support" />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <TextField
            name="phone"
            placeholder="Phone (+91)"
            formControl={control}
            label="Mobile Number"
            keyboardType="phone-pad"
          />

          <TextField
            name="email"
            placeholder="Email"
            formControl={control}
            label="Email"
          />

          <TextField
            name="orderId"
            placeholder="Order ID"
            formControl={control}
            label="Order ID"
          />

          <TextField
            name="tnxID"
            placeholder="Tax ID"
            formControl={control}
            label="Tax ID"
          />

          <View>
            <Text style={styles.label}>Select Issue</Text>

            <Controller
              control={control}
              name="issue"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  {/* <RNPickerSelect
                    onValueChange={onChange}
                    value={value}
                    placeholder={{ label: "Select issue type", value: "" }} 
                    items={issueOptions.map((issue) => ({
                      label: issue,
                      value: issue,
                      key: issue,
                    }))}
                    style={pickerSelectStyles}
                  /> */}
                  {error && <Text style={styles.error}>{error.message}</Text>}
                </>
              )}
            />
          </View>

          <TextField
            name="description"
            placeholder="Please describe your issue or request in detail..."
            formControl={control}
            label="How Can We Help You?"
            multiline
            numberOfLines={4}
          />

          <View style={styles.actions}>
            <TouchableOpacity onPress={() => reset()} style={styles.resetButton}>
              <Text style={styles.buttonText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              style={styles.submitButton}
            >
              <Text style={styles.buttonText}>Submit</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default SupportScreen;

const styles = StyleSheet.create({
  safeAreaContainer: { flex: 1, backgroundColor: "#ffffff" },
  container: {
    padding: 20,
    backgroundColor: "#fff",
  },
  label: {
    fontSize: 16,
    marginBottom: 4,
    fontWeight: "bold",
  },
  error: {
    fontSize: 12,
    color: "red",
    marginTop: 4,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  resetButton: {
    backgroundColor: "#aaa",
    padding: 12,
    borderRadius: 6,
    flex: 1,
    marginRight: 8,
    alignItems: "center",
  },
  submitButton: {
    backgroundColor: "#e91e63",
    padding: 12,
    borderRadius: 6,
    flex: 1,
    marginLeft: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
  },
});

const pickerSelectStyles = {
  inputIOS: {
    fontSize: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    backgroundColor: "#fff",
  },
  inputAndroid: {
    fontSize: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    backgroundColor: "#fff",
  },
};
