import React from "react";
import {
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export default function CustomDialog({
  children,
  trigger,
  title,
  description,
  close,
  closeLabel,
  open,
  onclose,
  disableOutsideClick = false,
}: {
  children: React.ReactNode;
  trigger?: React.ReactNode;
  title?: string;
  description?: string;
  close?: () => void;
  closeLabel?: string;
  open?: boolean;
  onclose?: (open: boolean) => void;
  disableOutsideClick?: boolean;
}) {
  const handleOverlayPress = () => {
    if (!disableOutsideClick && onclose) {
      onclose(false);
    }
  };

  const handleRequestClose = () => {
    if (onclose) {
      onclose(false);
    }
  };

  return (
    <>
      {trigger && (
        <TouchableOpacity onPress={() => onclose?.(true)}>
          {trigger}
        </TouchableOpacity>
      )}

      <Modal
        animationType="fade"
        transparent={true}
        visible={open}
        onRequestClose={handleRequestClose}
      >
        <TouchableWithoutFeedback onPress={handleOverlayPress}>
          <View style={styles.overlay}>
            <TouchableWithoutFeedback>
              <View style={styles.dialogContainer}>
                <ScrollView
                  contentContainerStyle={styles.scrollContent}
                  showsVerticalScrollIndicator={false}
                  bounces={false}
                >
                  {(title || description) && (
                    <View style={styles.dialogHeader}>
                      {title && <Text style={styles.dialogTitle}>{title}</Text>}
                      {description && (
                        <Text style={styles.dialogDescription}>
                          {description}
                        </Text>
                      )}
                    </View>
                  )}

                  <View style={styles.dialogContent}>{children}</View>

                  {close && (
                    <View style={styles.dialogFooter}>
                      <TouchableOpacity
                        onPress={close}
                        style={styles.closeButton}
                      >
                        <Text style={styles.closeButtonText}>
                          {closeLabel || "Close"}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  dialogContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 20,
    width: screenWidth,
    maxHeight: screenHeight * 0.85,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  dialogHeader: {
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    paddingBottom: 10,
  },
  dialogTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  dialogDescription: {
    fontSize: 14,
    color: "#666",
  },
  dialogContent: {
    marginTop: 10,
  },
  dialogFooter: {
    marginTop: 20,
    alignItems: "flex-end",
  },
  closeButton: {
    backgroundColor: "#F5F5F5",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CCC",
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
});
