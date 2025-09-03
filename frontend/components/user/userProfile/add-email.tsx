import { InputOTPField } from "@/components/ui/forms/InputOTPField";
import TextField from "@/components/ui/forms/TextField";
import { getEmailOtp, validateEmailOtp } from "@/libs/apis/api-user";
import {
  getErrorMessage,
  showErrorToast,
  showSuccessToast,
} from "@/libs/helper";
import { editProfileEmail } from "@/libs/schemas/user";
import {
  EditProfileEmail,
  EditProfileEmailProps,
  UserInSessionTypes,
} from "@/libs/types/user-types";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { updateUser } from "@/redux/userSlice";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import React, { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch } from "react-redux";

export default function AddEmail({ onClose }: EditProfileEmailProps) {
  const dispatch = useDispatch();
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [isSendingOtp, setIsSendingOtp] = useState<boolean>(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState<boolean>(false);

  const form = useForm<EditProfileEmail>({
    resolver: zodResolver(editProfileEmail),
    defaultValues: {
      email: "",
      otp: "",
    },
  });

  const handleSendOTP = async () => {
    const email = form.getValues("email").trim();
    if (!email) {
      form.setError("email", {
        message: "Please enter a valid email.",
      });
      return;
    }
  
    const isValidEmail = editProfileEmail.pick({ email: true }).safeParse({ email });
    if (!isValidEmail.success) {
      form.setError("email", {
        message: isValidEmail.error.errors[0].message || "Invalid email format.",
      });
      return;
    }


    setIsSendingOtp(true);
    try {
      dispatch(showLoader());
      await getEmailOtp({ identifier: email });
      setOtpSent(true);
      showSuccessToast("OTP sent to your email successfully!");
    } catch (error) {
      showErrorToast(getErrorMessage(error as AxiosError));
    } finally {
      dispatch(hideLoader());
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOTP: SubmitHandler<EditProfileEmail> = async (
    values: EditProfileEmail
  ) => {
    const otp = form.getValues("otp");
    if (!otp) {
      form.setError("otp", {
        message: "Please enter a otp.",
      });
      return;
    }

    setIsVerifyingOtp(true);
    try {
      dispatch(showLoader());
      const response = await validateEmailOtp({
        identifier: values.email,
        otp,
      });
      const updatedUser: UserInSessionTypes = response.data.data;
      showSuccessToast("Email verified successfully!");
      dispatch(updateUser(updatedUser));
      form.reset();
      onClose(); 
    } catch (error) {
      showErrorToast(getErrorMessage(error as AxiosError));
    } finally {
      dispatch(hideLoader());
      setIsVerifyingOtp(false);
    }
  };

  return (
    
    <View style={styles.container}>
      <View style={styles.formContainer}>
        <TextField
          name="email"
          label="Email"
          placeholder="Email"
          formControl={form.control}
          inputType="text" 
          readonly={otpSent}
        />

        {!otpSent ? (
          <TouchableOpacity
            onPress={handleSendOTP}
            disabled={isSendingOtp}
            style={[styles.button, styles.sendOtpButton, isSendingOtp && styles.buttonDisabled]}
          >
            {isSendingOtp ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.buttonText}>Send OTP</Text>
            )}
          </TouchableOpacity>
        ) : (
          <>
            <Text style={styles.otpHintText}>
              OTP has been sent to your email. Please enter it below.
            </Text>
            <InputOTPField
              name="otp"
              maxLength={6}
              formControl={form.control}
            />

            <TouchableOpacity
              onPress={form.handleSubmit(handleVerifyOTP)}
              disabled={isVerifyingOtp}
              style={[styles.button, styles.verifyButton, isVerifyingOtp && styles.buttonDisabled]}
            >
              {isVerifyingOtp ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.buttonText}>Verify OTP</Text>
              )}
            </TouchableOpacity>
          </>
        )}
      </View>

      <View style={styles.footerButtons}>
        <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
   
    justifyContent: "center", 
    alignItems: "center", 
    width: "100%", 
  },
  formContainer: {
   
    width: "100%", 
    
  },
  button: {
    paddingVertical: 12, 
    borderRadius: 8, 
    alignItems: "center",
    justifyContent: "center",
    marginTop: 15, 
  },
  sendOtpButton: {
    backgroundColor: "#E40046", 
  },
  verifyButton: {
    backgroundColor: "#E40046",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  otpHintText: {
    fontSize: 14, 
    color: "#666", 
    textAlign: "center",
    marginBottom: 15,
  },
  footerButtons: {
    flexDirection: "row",
    justifyContent: "flex-end", 
    width: "100%",
    paddingHorizontal: 20, 
    marginTop: 20, 
  },
  cancelButton: {
    backgroundColor: "#F0F0F0", 
    paddingVertical: 10, 
    paddingHorizontal: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CCC",
  },
  cancelButtonText: {
    color: "#333", 
    fontSize: 14,
    fontWeight: "600",
  },
});