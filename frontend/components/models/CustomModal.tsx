import React from "react";
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import Modal from "react-native-modal";

interface CustomModalProps {
  isVisible: boolean;
  onClose: () => void;
  title?: string;
  children?: React.ReactNode;
  confirmText?: string;
  onConfirm?: () => void;
  backdropStyle?: StyleProp<ViewStyle>;
  position?: "center" | "bottom";
}

const CustomModal: React.FC<CustomModalProps> = ({
  isVisible,
  onClose,
  title = "Modal Title",
  children,
  confirmText = "OK",
  onConfirm,
  backdropStyle,
  position = "center",
}) => {
  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      animationIn={position === "bottom" ? "slideInUp" : "zoomIn"}
      animationOut={position === "bottom" ? "slideOutDown" : "zoomOut"}
      style={[styles.modal, position === "bottom" && styles.bottomPosition]}
      backdropOpacity={0.5}
      backdropTransitionOutTiming={0}
      backdropColor="black"
      customBackdrop={
        backdropStyle ? (
          <View style={[StyleSheet.absoluteFill, backdropStyle]} />
        ) : undefined
      }
    >
      <View style={[styles.modalContent]}>
        {!!title && <Text style={styles.title}>{title}</Text>}
        <View style={styles.content}>{children}</View>
        <View style={styles.buttonRow}>
          <Pressable onPress={onClose} style={styles.button}>
            <Text style={styles.buttonText}>Cancel</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              onConfirm?.();
              onClose();
            }}
            style={[styles.button, styles.confirmButton]}
          >
            <Text style={[styles.buttonText, { color: "#fff" }]}>
              {confirmText}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: "center", // default
    margin: 0,
  },
  bottomPosition: {
    justifyContent: "flex-end", // override when `position === "bottom"`
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: "100%",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  content: {
    marginBottom: 16,
    backgroundColor: "#007BFF",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  button: {
    marginLeft: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
    backgroundColor: "#eee",
  },
  confirmButton: {
    backgroundColor: "#007BFF",
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "600",
  },
});

export default CustomModal;
