import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import React from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch } from "react-redux";
import { AxiosError } from "axios";

import TextField from "@/components/ui/forms/TextField";

import { showLoader, hideLoader } from "@/redux/uiSlice";
import { updateUser } from "@/redux/userSlice";
import { updateUserProfile } from "@/libs/apis/api-user";
import { getErrorMessage, showErrorToast } from "@/libs/helper";
import { editProfileSchema } from "@/libs/schemas/user";
import { EditProfileFields, EditProfileProps } from "@/libs/types/user-types";

export default function EditProfile({ user, onClose }: EditProfileProps) {
  const dispatch = useDispatch();

  const form = useForm<EditProfileFields>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      _id: user._id,
      first_name: user.first_name || "",
      last_name: user.last_name || "",
    },
  });

  const onSubmit: SubmitHandler<EditProfileFields> = async (values) => {
    try {
      dispatch(showLoader());
      const response = await updateUserProfile(values);
      dispatch(
        updateUser({
          _id: response.data.data._id,
          first_name: response.data.data.first_name,
          last_name: response.data.data.last_name,
          phone: response.data.data.phone,
          email: response.data.data.email,
          isPassword: response.data.data.isPassword,
          role: "",
          addresses: [],
          wishlist: [],
          cart: undefined
        })
      );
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
      <Text style={styles.heading}>Edit Profile</Text>

      <View style={styles.form}>
        <View style={styles.gridContainer}>
          <View style={styles.gridItem}>
            <TextField
              name="first_name"
              label="First Name"
              placeholder="First Name"
              formControl={form.control}
              inputType="text"
            />
          </View>
          <View style={styles.gridItem}>
            <TextField
              name="last_name"
              label="Last Name"
              placeholder="Last Name"
              formControl={form.control}
              inputType="text"
            />
          </View>
        </View>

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
    width: "100%",
    padding: 20,
  },
  heading: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#000",
    alignSelf: "flex-start",
  },
  form: {
    width: "100%",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  gridItem: {
    width: "48%",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 20,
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
