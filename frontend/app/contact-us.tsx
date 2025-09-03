import GradientHeader from "@/components/cutsom-headers/Header";
import TextField from "@/components/ui/forms/TextField";
import { addContactUs } from "@/libs/apis/api-public";
import {
  getErrorMessage,
  showErrorToast,
  showSuccessToast,
} from "@/libs/helper";
import { contactUsSchema } from "@/libs/schemas/common";
import { ContactUsDataType } from "@/libs/types/public-types";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { Stack, useRouter } from "expo-router";
import React from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

type pictures =
  | {
      type: string;
      uri: string;
    }[]
  | undefined;

const ContactUscreen = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const { control, handleSubmit, reset } = useForm<ContactUsDataType>({
    defaultValues: {
      full_name: "",
      message: "",
      pictures: undefined,
      file: undefined,
      phone: "",
      email: "",
    },
    resolver: zodResolver(contactUsSchema),
  });

  const onSubmit: SubmitHandler<ContactUsDataType> = async (
    values: ContactUsDataType
  ) => {
    try {
      dispatch(showLoader());
      const newValues: ContactUsDataType = { ...values };
      await addContactUs(newValues);
      reset();
      dispatch(hideLoader());
      showSuccessToast(
        "Thank you for reaching out! We’ll get back to you soon."
      );
      router.push("/(tabs)");
    } catch (error) {
      dispatch(hideLoader());
      showErrorToast(getErrorMessage(error as AxiosError));
    }
  };

  const pickImageAsync = async (value: pictures, calllback: any) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 1,
    });

    if (!result.canceled) {
      const newFiles = result.assets.map((asset) => ({
        uri: asset.uri,
        type: asset.mimeType || "image/jpeg",
        name: asset.fileName || `image-${Date.now()}.jpg`,
      }));

      const existingUris = value?.map((img) => img.uri);
      const uniqueNewFiles = newFiles.filter(
        (img) => !existingUris?.includes(img.uri)
      );

      calllback(uniqueNewFiles);
    }
  };

  const handlePickFile = async (onChange: any) => {
    const result = await DocumentPicker.getDocumentAsync({
      type: "application/pdf",
      copyToCacheDirectory: true,
    });

    if (result.assets?.[0]?.uri) {
      const file = {
        uri: result.assets[0].uri,
        type: "application/pdf",
        name: result.assets[0].name || `file-${Date.now()}.pdf`,
      };

      onChange(file);
    }
  };

  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView
      style={[styles.safeAreaContainer, { paddingTop: insets.top * -1 }]}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <GradientHeader title={"Contact us"} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <TextField
            name="full_name"
            placeholder="Full Name"
            formControl={control}
            label="Full Name"
          />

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
            name="message"
            placeholder="Message"
            formControl={control}
            label="Message"
            multiline
            numberOfLines={4}
          />

          <Controller
            control={control}
            name="pictures"
            render={({ field: { onChange, value } }) => (
              <View>
                <TouchableOpacity
                  onPress={() =>
                    pickImageAsync(value, (newFiles: any[]) => {
                      const updatedFiles = value?.length
                        ? [...value, ...newFiles]
                        : [...newFiles];
                      onChange(updatedFiles);
                    })
                  }
                  style={styles.fileButton}
                >
                  <Text style={styles.fileButtonText}>
                    {value?.length
                      ? `Add More Images (${value.length} selected)`
                      : "Add Image(s)"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          />

          <Controller
            control={control}
            name="file"
            render={({ field: { onChange, value } }) => (
              <TouchableOpacity
                onPress={() => handlePickFile(onChange)}
                style={styles.fileButton}
              >
                <Text style={styles.fileButtonText}>
                  {value ? `Add New File (1 added)` : "Add File"}
                </Text>
              </TouchableOpacity>
            )}
          />

          <View style={styles.actions}>
            <TouchableOpacity
              onPress={() => reset()}
              style={styles.resetButton}
            >
              <Text style={styles.buttonText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              style={styles.submitButton}
            >
              <Text style={styles.buttonText}>Send</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ContactUscreen;

const styles = StyleSheet.create({
  safeAreaContainer: { flex: 1, backgroundColor: "#ffffff" },
  container: {
    padding: 20,
    backgroundColor: "#fff",
  },
  heading: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: "center",
    fontWeight: "bold",
  },
  input: {
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 12 : 8,
    marginBottom: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  fileButton: {
    backgroundColor: "#f1f1f1",
    padding: 12,
    borderRadius: 6,
    marginBottom: 16,
    alignItems: "center",
  },
  fileButtonText: {
    color: "#333",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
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
