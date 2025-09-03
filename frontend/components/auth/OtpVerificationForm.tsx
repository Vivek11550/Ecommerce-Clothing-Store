import { getAuthOtp } from "@/libs/apis/api-auth";
import {
  getErrorMessage,
  showErrorToast,
  showSuccessToast,
} from "@/libs/helper";
import { authService } from "@/libs/services/auth-service";
import { OtpFormFields } from "@/libs/types/auth-types";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { updateUser } from "@/redux/userSlice";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import React, { useEffect, useRef, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch } from "react-redux";
import { AuthOtpSchema } from "../../libs/schemas/auth";

interface OtpVerificationFormRNProps {
  phoneNumber: string;
  onOtpVerified: () => void;
  isLoadingGlobal: boolean;
  setIsLoadingGlobal: (loading: boolean) => void;
}

const OtpVerificationFormRN: React.FC<OtpVerificationFormRNProps> = ({
  phoneNumber,
  onOtpVerified,
  isLoadingGlobal,
  setIsLoadingGlobal,
}) => {
  const dispatch = useDispatch();
  const [resendTimeout, setResendTimeout] = useState<number>(30);
  const otpRefs = useRef<(TextInput | null)[]>([]);

  const form = useForm<OtpFormFields>({
    resolver: zodResolver(AuthOtpSchema),
    defaultValues: {
      phone: phoneNumber,
      otp: ["", "", "", "", "", ""],
    },
  });

  const handleOtpChange = (text: string, index: number) => {
    const currentOtp = form.getValues("otp");
    const newOtp = [...currentOtp];

    if (text === "") {
      newOtp[index] = "";
      form.setValue("otp", newOtp);

      if (index > 0) {
        otpRefs.current[index - 1]?.focus();
      }
      return;
    }

    if (/^\d$/.test(text)) {
      newOtp[index] = text;
      form.setValue("otp", newOtp);

      if (index < newOtp.length - 1) {
        otpRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyPress = (event: any, index: number) => {
    const currentOtp = form.getValues("otp");
    const newOtp = [...currentOtp];

    if (event.nativeEvent.key === "Backspace") {
      if (newOtp[index] === "") {
        if (index > 0) {
          otpRefs.current[index - 1]?.focus();
        }
      }
      newOtp[index] = "";
      form.setValue("otp", newOtp);
    }
  };

  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (resendTimeout > 0) {
      timer = setTimeout(() => setResendTimeout((prev) => prev - 1), 1000);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [resendTimeout]);

  useEffect(() => {
    otpRefs.current[0]?.focus();
  }, []);

  const handleResend = async () => {
    try {
      setIsLoadingGlobal(true);
      dispatch(showLoader());
      const response = await getAuthOtp({ phone: phoneNumber });
      if (response && response.error && response.message) {
        showErrorToast(response.message || "Failed to resend OTP.");
      } else {
        form.reset();
        setResendTimeout(30);
      }
    } catch (error: unknown) {
      showErrorToast(
        (error as AxiosError).message ||
          "An unexpected error occurred during resend."
      );
    } finally {
      dispatch(hideLoader());
      setIsLoadingGlobal(false);
    }
  };

  const onSubmit: SubmitHandler<OtpFormFields> = async (data) => {
    try {
      dispatch(showLoader());
      console.log("validateOtp");
      const response = await authService.validateOtp(data);
      if (response?.error) {
        form.setError("otp", {
          message: response.message,
        });
      } else {
        showSuccessToast("Loged in successfully!");
        const userData = response;
        dispatch(updateUser(userData));
        onOtpVerified();
        // router.push("/(tabs)");
      }
    } catch (error: unknown) {
      form.setError("otp", {
        message: getErrorMessage(error as AxiosError),
      });
    } finally {
      dispatch(hideLoader());
    }
  };

  return (
    <>
      <Text style={styles.subtitle}>OTP sent to {phoneNumber}</Text>
      <View style={styles.otpContainer}>
        {Array.from({ length: 6 }).map((_, index) => (
          <TextInput
            key={index}
            ref={(el) => {
              otpRefs.current[index] = el;
            }}
            style={styles.otpBox}
            keyboardType="number-pad"
            maxLength={1}
            value={form.watch("otp")[index] || ""}
            onChangeText={(text) => handleOtpChange(text, index)}
            onKeyPress={(event) => handleKeyPress(event, index)}
            editable={!isLoadingGlobal}
          />
        ))}
      </View>
      {form.formState.errors.otp && (
        <Text style={styles.errorText}>
          {form.formState.errors.otp.message}
        </Text>
      )}

      <TouchableOpacity
        style={styles.button}
        onPress={form.handleSubmit(onSubmit)}
        disabled={isLoadingGlobal}
      >
        {isLoadingGlobal ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Verify OTP</Text>
        )}
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.resendButton}
        onPress={handleResend}
        disabled={resendTimeout > 0 || isLoadingGlobal}
      >
        <Text style={styles.resendButtonText}>
          {resendTimeout > 0 ? `Resend OTP in ${resendTimeout}s` : "Resend OTP"}
        </Text>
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
  otpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 15,
  },
  otpBox: {
    width: 40,
    height: 50,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    fontSize: 18,
    textAlign: "center",
    marginHorizontal: 5,
    backgroundColor: "white",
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
  resendButton: {
    marginTop: 5,
  },
  resendButtonText: {
    color: "#E40046",
    fontSize: 14,
    textDecorationLine: "underline",
  },
  errorText: {
    color: "red",
    fontSize: 12,
    textAlign: "center",
    marginBottom: 10,
  },
});

export default OtpVerificationFormRN;
