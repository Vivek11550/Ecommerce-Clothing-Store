import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import React from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch } from "react-redux";
import { AxiosError } from "axios";

import TextField from "@/components/ui/forms/TextField"; 
import { showLoader, hideLoader } from "@/redux/uiSlice";
import { getErrorMessage, showErrorToast, showSuccessToast } from "@/libs/helper";
import { updateProfilePassword } from "@/libs/schemas/user";
import { UpdateProfilePassword, PasswordProps } from "@/libs/types/user-types"; 
import { updateUserPassword } from "@/libs/apis/api-user"; 
import { router } from "expo-router";


export default function UpdatePassword({ user, onClose }: PasswordProps) {
  const dispatch = useDispatch();

  const form = useForm<UpdateProfilePassword>({
    resolver: zodResolver(updateProfilePassword),
    defaultValues: {
      oldPassword: "",
      confirmPassword: "",
      newPassword: "",
    },
  });

  const onSubmit: SubmitHandler<UpdateProfilePassword> = async (values) => {
    try {
      dispatch(showLoader());
      const newUser = {
        ...values,
        _id: user, 
      };
      const response = await updateUserPassword(newUser);
      showSuccessToast(response.data.message);
      form.reset(); 
      onClose(); 
    } catch (error) {
      showErrorToast(getErrorMessage(error as AxiosError));
    } finally {
      dispatch(hideLoader());
    }
  };

  return (
    <View style={styles.container}>
     
      <View style={styles.form}>
        <TextField
          name="oldPassword"
          label="Old Password"
          placeholder="Enter Old Password"
          formControl={form.control}
          inputType="password"
        />

        <TextField
          name="newPassword"
          label="New Password"
          placeholder="Enter New Password"
          formControl={form.control}
          inputType="password"
        />

        <TextField
          name="confirmPassword"
          label="Confirm Password"
          placeholder="Confirm New Password"
          formControl={form.control}
          inputType="password"
        />

        
        <TouchableOpacity
          onPress={() => {
            
            router.push("/(auth)/forgot-password")
          }}
          style={styles.forgotPasswordLinkContainer}
        >
          <Text style={styles.forgotPasswordText}>Forgot Password ?</Text>
        </TouchableOpacity>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            onPress={onClose}
            style={[styles.button, styles.cancelButton]}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={form.handleSubmit(onSubmit)}
            style={[styles.button, styles.saveButton]}
          >
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
  },
  form: {
    // space-y-3 is handled by marginBottom in TextField and spacing here
  },
  forgotPasswordLinkContainer: {
    marginTop: 20, // mt-6 (Adjusted for RN)
    alignSelf: 'flex-start', // Align to left
  },
  forgotPasswordText: {
    color: "#DC2626", // text-red-600
    // Add underline or different styling if desired
  },
  buttonContainer: {
    flexDirection: "row", // flex
    justifyContent: "flex-end", // justify-end
    marginTop: 20, // mt-3 (Adjusted for RN, can be 10-20)
    gap: 10, // space-x-2 (Using gap for spacing)
  },
  button: {
    paddingVertical: 12, // size="lg" equivalent
    paddingHorizontal: 20,
    borderRadius: 8, // Consistent button rounding
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    backgroundColor: "#F0F0F0", // variant="outline"
    borderWidth: 1,
    borderColor: "#CCC",
  },
  cancelButtonText: {
    color: "#333", // Text color for outline button
    fontSize: 16,
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "#E40046", // Default button primary color
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});