import React, { useRef } from "react";
import { Control, Controller } from "react-hook-form";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { z, ZodTypeAny } from "zod";

interface InputOTPFieldProps {
  name: string;
  label?: string;
  maxLength: number;
  formControl: Control<z.infer<ZodTypeAny>>;
  description?: string;
  onchange?: (val: string) => void;
}

export const InputOTPField: React.FC<InputOTPFieldProps> = ({
  name,
  label,
  maxLength = 6,
  formControl,
  description,
  onchange,
}) => {
  const inputRefs = useRef<(TextInput | null)[]>([]);

  return (
    <Controller
      control={formControl}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const otpValue = value || "";

        const handleTextChange = (text: string, index: number) => {
          let otpArr = otpValue.split("");
          otpArr[index] = text.slice(-1);

          const updatedValue = otpArr.join("").slice(0, maxLength);
          onChange(updatedValue);
          onchange?.(updatedValue);

          if (text && index < maxLength - 1) {
            inputRefs.current[index + 1]?.focus();
          }
        };

        return (
          <View style={styles.container}>
            {label && <Text style={styles.label}>{label}</Text>}

            <View style={styles.otpRow}>
              {Array.from({ length: maxLength }).map((_, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => {
                    inputRefs.current[index] = ref;
                  }}
                  value={otpValue[index] || ""}
                  onChangeText={(text) => handleTextChange(text, index)}
                  onKeyPress={({ nativeEvent }) => {
                    if (
                      nativeEvent.key === "Backspace" &&
                      !otpValue[index] &&
                      index > 0
                    ) {
                      inputRefs.current[index - 1]?.focus();
                    }
                  }}
                  keyboardType="numeric"
                  maxLength={1}
                  style={[styles.otpInput, error && styles.errorBorder]}
                  textAlign="center"
                  autoFocus={index === 0 && otpValue.length === 0}
                />
              ))}
            </View>

            {description && (
              <Text style={styles.description}>{description}</Text>
            )}
            {error?.message && (
              <Text style={styles.errorText}>{error.message}</Text>
            )}
          </View>
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    alignItems: "center",
  },
  label: {
    fontSize: 16,
    color: "#333",
    marginBottom: 8,
    fontWeight: "600",
  },
  otpRow: {
    flexDirection: "row",
    justifyContent: "center",
  },
  otpInput: {
    width: 38,
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    fontSize: 18,
    color: "#000",
    backgroundColor: "#fff",
    marginHorizontal: 5,
    marginVertical: 5,
  },
  description: {
    marginTop: 8,
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
  errorText: {
    marginTop: 6,
    fontSize: 12,
    color: "red",
    textAlign: "center",
  },
  errorBorder: {
    borderColor: "red",
  },
});
