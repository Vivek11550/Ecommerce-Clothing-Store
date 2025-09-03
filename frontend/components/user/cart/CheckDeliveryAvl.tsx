import { checkIsDeliverable } from "@/libs/apis/api-user";
import { getErrorMessage, showErrorToast } from "@/libs/helper";
import { CheckAvailabilitySchema } from "@/libs/schemas/common";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import React, { useEffect, useState } from "react";
import { Control, Controller, SubmitHandler, useForm } from "react-hook-form";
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
import { z } from "zod";

export type CheckAvailabilityField = z.infer<typeof CheckAvailabilitySchema>;

export default function CheckDeliveryAvl({
  refreshing,
}: {
  refreshing: boolean;
}) {
  const dispatch = useDispatch();
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CheckAvailabilityField>({
    defaultValues: {
      pincode: "",
    },
    resolver: zodResolver(CheckAvailabilitySchema),
    mode: "onChange",
  });

  const {
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = form;

  const onSubmit: SubmitHandler<CheckAvailabilityField> = async (
    values: CheckAvailabilityField
  ) => {
    setIsSubmitting(true);
    dispatch(showLoader());
    try {
      const pincode = values.pincode.toUpperCase();
      const response = await checkIsDeliverable({ pincode });

      if (response?.data?.data === 1) {
        setIsAvailable(true);
        form.reset();
      } else if (response?.data?.data === 0) {
        setIsAvailable(false);
      } else {
        setIsAvailable(false);
      }
    } catch (error: unknown) {
      setIsAvailable(false);
      showErrorToast(getErrorMessage(error as AxiosError));
    } finally {
      setIsSubmitting(false);
      dispatch(hideLoader());
    }
  };

  const RNButton: React.FC<{
    children: React.ReactNode;
    onPress: () => void;
    disabled?: boolean;
    style?: object;
    textStyle?: object;
  }> = ({ children, onPress, disabled, style, textStyle }) => (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[styles.buttonBase, disabled && styles.buttonDisabled, style]}
    >
      {isSubmitting ? (
        <ActivityIndicator color="white" size="small" />
      ) : (
        <Text style={[styles.buttonText, textStyle]}>{children}</Text>
      )}
    </TouchableOpacity>
  );

  useEffect(() => {
    if (refreshing) {
      form.clearErrors("pincode");
      form.reset({ pincode: "" });
      setIsAvailable(null);
    }
  }, [refreshing]);

  return (
    <>
      <View style={styles.container}>
        <View style={styles.formRow}>
          <View style={styles.inputWrapperOut}>
            <Controller
              control={control as Control<any>}
              name="pincode"
              render={({ field: { onChange, onBlur, value } }) => (
                <View
                  style={[
                    styles.inputWrapper,
                    Platform.OS === "ios" && { padding: 10 },
                  ]}
                >
                  <TextInput
                    placeholder="Enter Pincode"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    keyboardType="numeric"
                  />
                </View>
              )}
            />
          </View>
          <RNButton
            onPress={handleSubmit(onSubmit)}
            disabled={
              isSubmitting || watch("pincode").length !== 6 || !!errors.pincode
            }
            style={styles.checkButton}
          >
            Check Availability
          </RNButton>
        </View>

        {errors.pincode && (
          <Text style={styles.errorText}>{errors.pincode.message}</Text>
        )}
      </View>
      {isAvailable !== null && (
        <View style={styles.statusMessageContainer}>
          <Text
            style={[
              styles.statusMessageText,
              isAvailable ? styles.availableText : styles.notAvailableText,
            ]}
          >
            {isAvailable
              ? "Delivery is available for this pincode! 🚚"
              : "Sorry, delivery is not available for this pincode. ❌"}
          </Text>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "column",
    borderRadius: 10,
    marginBottom: 4,
    backgroundColor: "#fff",
  },
  formRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 5,
  },
  inputWrapper: {
    flex: 1,
    borderRadius: 10,
    justifyContent: "center",
    paddingLeft: 10,
  },
  inputWrapperOut: {
    flex: 1,
    borderRadius: 10,
    backgroundColor: "white",

    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 5,
        borderWidth: 1,
        borderColor: "transparent",
      },
    }),

    overflow: Platform.OS === "android" ? "hidden" : "visible",
  },

  pincodeInput: {},
  textInputStyle: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    paddingVertical: 6,
    paddingHorizontal: 10,
    fontSize: 14,
    height: 38,
    flex: 1,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 4,
  },
  buttonBase: {
    paddingVertical: 6,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    height: 46,
  },
  buttonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  checkButton: {
    backgroundColor: "#F83758",
  },
  statusMessageContainer: {
    marginTop: 5,
    alignSelf: "flex-start",
    paddingHorizontal: 15,
  },
  statusMessageText: {
    fontSize: 14,
    fontWeight: "500",
    textAlign: "left",
  },
  availableText: {
    color: "#10B981",
  },
  notAvailableText: {
    color: "#EF4444",
  },
});
