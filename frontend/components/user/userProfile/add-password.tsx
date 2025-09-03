import TextField from "@/components/ui/forms/TextField";
import { updateUserProfile } from "@/libs/apis/api-user";
import { getErrorMessage, showErrorToast } from "@/libs/helper";
import { editProfilePassword } from "@/libs/schemas/user";
import { EditProfilePassword, PasswordProps } from "@/libs/types/user-types";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { updateUser } from "@/redux/userSlice";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import React from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useDispatch } from "react-redux";
export default function AddPassword({ user, onClose }: PasswordProps) {
  const dispatch = useDispatch();

  const form = useForm<EditProfilePassword>({
    resolver: zodResolver(editProfilePassword),
    defaultValues: {
      password: "",
    },
  });

  const onSubmit: SubmitHandler<EditProfilePassword> = async (values) => {
    try {
      dispatch(showLoader());
      const newUser = {
        ...values,
        _id: user, 
      };
      const response = await updateUserProfile(newUser);
      dispatch(updateUser(response.data.data));
      form.reset(values); 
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
          name="password"
          label="Password"
          placeholder="Password"
          formControl={form.control}
          inputType="password"
        />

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
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  form: {
    
    width: "100%", 
   
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "flex-end", 
    marginTop: 20, 
    gap: 10, 
  },
  button: {
    paddingVertical: 10, 
    paddingHorizontal: 15, 
    borderRadius: 8, 
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    backgroundColor: "#F0F0F0", 
    borderWidth: 1,
    borderColor: "#CCC",
  },
  cancelButtonText: {
    color: "#333", 
    fontSize: 14,
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "#E40046", 
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});