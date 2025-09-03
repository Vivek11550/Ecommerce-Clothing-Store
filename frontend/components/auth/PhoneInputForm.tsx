import { getAuthOtp } from "@/libs/apis/api-auth";
import { showErrorToast, showSuccessToast } from "@/libs/helper";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import React from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch } from "react-redux";
import { phoneValSchema } from "../../libs/schemas/auth";

interface PhoneInputProps {
  onOtpSent: (phoneNumber: string) => void;
  isLoadingGlobal: boolean;
  setIsLoadingGlobal: (loading: boolean) => void;
}

type PhoneFormFields = {
  phone: string;
};

const PhoneInputForm: React.FC<PhoneInputProps> = ({
  onOtpSent,
  isLoadingGlobal,
  setIsLoadingGlobal,
}) => {
  const dispatch = useDispatch();
  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
    reset,
  } = useForm<PhoneFormFields>({
    resolver: zodResolver(phoneValSchema),
    defaultValues: {
      phone: "",
    },
  });

  const onSubmit: SubmitHandler<PhoneFormFields> = async (data) => {
    console.log("data PhoneInputForm ", data);
    setIsLoadingGlobal(true);
    try {
      dispatch(showLoader());
      const response = await getAuthOtp({
        phone: data.phone,
      });
      console.log("response ", response);
      if (response?.error && response?.message) {
        console.log(1);
        showErrorToast(response.message || "Failed to send OTP.");
      } else {
        console.log(2);
        showSuccessToast("OTP has been sent to your phone.");
        onOtpSent(data.phone);
        reset();
      }
    } catch (error: unknown) {
      console.log("error ", error);
      showErrorToast(
        (error as AxiosError).message || "An unexpected error occurred."
      );
    } finally {
      setIsLoadingGlobal(false);
      dispatch(hideLoader());
    }
  };

  return (
    <>
      <Text style={styles.subtitle}>Enter your phone number to continue</Text>
      <Text style={styles.label}>Mobile Number</Text>
      <View
        style={[
          styles.inputContainer,
          {
            paddingVertical: Platform.OS === "ios" ? 14 : 5,
          },
        ]}
      >
        <Text style={styles.countryCode}>+91</Text>
        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Enter phone number"
              keyboardType="phone-pad"
              maxLength={10}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              editable={!isLoadingGlobal}
            />
          )}
        />
      </View>
      {errors.phone && (
        <Text style={styles.errorText}>{errors.phone.message}</Text>
      )}

      <TouchableOpacity
        style={styles.button}
        onPress={handleSubmit(onSubmit)}
        disabled={isLoadingGlobal}
      >
        {isLoadingGlobal ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Send OTP</Text>
        )}
      </TouchableOpacity>
    </>
  );
};

const styles = StyleSheet.create({
  subtitle: {
    textAlign: "center",
    color: "#777",
    fontSize: 14,
    marginBottom: 20,
  },
  label: {
    color: "#555",
    fontSize: 18,
    fontWeight: "500",
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 13,
    marginBottom: 15,
    width: "80%",
    backgroundColor: "white",
  },
  countryCode: {
    fontSize: 16,
    color: "#555",
    marginRight: 8,
    paddingLeft: 10,
  },
  input: {
    fontSize: 16,
    color: "#222",
  },
  button: {
    backgroundColor: "#E40046",
    borderRadius: 8,
    paddingVertical: 14,
    width: "80%",
    alignItems: "center",
    marginBottom: 15,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  errorText: {
    color: "red",
    fontSize: 12,
    textAlign: "center",
    marginBottom: 15,
  },
});

export default PhoneInputForm;
