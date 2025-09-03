import { Eye, EyeOff } from "lucide-react-native";
import React, { useState } from "react";
import { Control, Controller } from "react-hook-form";
import {
  KeyboardTypeOptions,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

interface TextFieldProps {
  name: string;
  label?: string;
  placeholder?: string;
  inputType?: "text" | "password" | "number";
  formControl: Control<any>;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  readonly?: boolean;
  onchange?: (val: any) => void;
  upperCase?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  keyboardType?: KeyboardTypeOptions;
}

const TextField: React.FC<TextFieldProps> = ({
  name,
  label,
  placeholder,
  inputType = "text",
  formControl,
  prefix,
  suffix,
  readonly = false,
  onchange,
  upperCase = false,
  multiline = false,
  numberOfLines = 1,
  keyboardType = "default",
}) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isPasswordField = inputType === "password";

  return (
    <View style={styles.inputContainer}>
      {label && <Text style={styles.label}>{label}</Text>}
      <Controller
        control={formControl}
        name={name}
        render={({
          field: { onChange, onBlur, value },
          fieldState: { error },
        }) => (
          <>
            <View style={styles.inputWrapper}>
              <TextInput
                style={[
                  styles.input,
                  error && styles.inputError,
                  isPasswordField && styles.passwordInputPadding,
                  multiline && numberOfLines > 1 && styles.textArea,
                ]}
                placeholder={placeholder}
                onBlur={onBlur}
                onChangeText={(val) => {
                  if (upperCase) {
                    onChange(val.toUpperCase());
                    onchange?.(val.toUpperCase());
                  } else {
                    onChange(val);
                    onchange?.(val);
                  }
                }}
                value={value}
                secureTextEntry={isPasswordField && !isPasswordVisible}
                autoCapitalize="none"
                editable={!readonly}
                keyboardType={keyboardType}
                multiline={multiline}
                numberOfLines={numberOfLines}
              />

              {isPasswordField && (
                <Pressable
                  onPress={() => setIsPasswordVisible((prev) => !prev)}
                  style={styles.eyeButton}
                >
                  {isPasswordVisible ? (
                    <EyeOff size={22} color="#888" />
                  ) : (
                    <Eye size={22} color="#888" />
                  )}
                </Pressable>
              )}
            </View>

            {error && <Text style={styles.errorText}>{error.message}</Text>}
          </>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    width: "100%",
    flex: 1,
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    color: "#333",
    marginBottom: 5,
    fontWeight: "600",
  },
  inputWrapper: {
    position: "relative",
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    paddingHorizontal: 10,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
    paddingHorizontal: 10,
    backgroundColor: "white",
    color: "#000",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  passwordInputPadding: {
    paddingRight: 50,
  },
  inputError: {
    borderColor: "red",
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 5,
  },
  eyeButton: {
    position: "absolute",
    right: 15,
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  prefix: {
    marginRight: 8,
  },
  suffix: {
    marginLeft: 8,
  },
});

export default TextField;
