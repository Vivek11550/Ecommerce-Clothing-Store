import { addReview } from "@/libs/apis/api-user";
import { getErrorMessage, showSuccessToast } from "@/libs/helper";
import { UserReviewSchema } from "@/libs/schemas/common";
import { ReviewDataType } from "@/libs/types/common-types";
import { RootState } from "@/redux/store";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { Ionicons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import React, { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Modal from "react-native-modal";
import { useDispatch, useSelector } from "react-redux";
import { z } from "zod";
import TextField from "../ui/forms/TextField";
import StarRating from "../user/orders/StarRating";

const { height: screenHeight } = Dimensions.get("window");
type FormFields = z.infer<typeof UserReviewSchema>;

const ReviewModel = ({
  isVisible,
  productId,
  onClose,
}: {
  isVisible: boolean;
  productId: string;
  onClose: () => void;
}) => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user);
  const [error, setError] = useState("");

  const form = useForm<FormFields>({
    defaultValues: {
      title: "",
      description: "",
      rating: 0,
    },
    resolver: zodResolver(UserReviewSchema),
  });

  const formstate = form.watch();
  

  if (!user) return null;

  const handleSubmitReview: SubmitHandler<FormFields> = async (data) => {
    const controller = new AbortController();
    try {
      dispatch(showLoader());

      const newData: ReviewDataType = {
        ...data,
        user_id: user._id,
        productId,
        status: false,
      };

      const res = await addReview(newData, controller);
      showSuccessToast(res.data.message);
      form.reset();
      setError("");
      onClose();
    } catch (e) {
      setError(getErrorMessage(e as AxiosError));
    } finally {
      dispatch(hideLoader());
    }
  };

  return (
    <Modal
      isVisible={isVisible}
      style={styles.modalContainer}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      backdropTransitionOutTiming={0}
      avoidKeyboard
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollViewContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={30} color="#000" />
          </TouchableOpacity>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Add Review and Rate the Product
            </Text>

            <View style={styles.formContainer}>
              <TextField
                name="title"
                label="Title"
                placeholder="Title"
                inputType="text"
                formControl={form.control}
              />

              <TextField
                name="description"
                label="Add Review"
                placeholder="Add Review"
                formControl={form.control}
                multiline
                numberOfLines={3}
              />

              <Text style={styles.ratingLabel}>Your Rating</Text>
              <StarRating name="rating" control={form.control} />

              <Text style={styles.errorText}>{error}</Text>
            </View>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={form.handleSubmit(handleSubmitReview)}
            >
              <Text style={styles.primaryButtonText}>Submit</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    margin: 0,
    marginTop: "10%",
    justifyContent: "flex-end",
  },
  keyboardView: {
    flex: 1,
    backgroundColor: "#FFECEC",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: "hidden",
  },
  scrollViewContent: {
    minHeight: screenHeight,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: "100%",
    maxWidth: 450,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 25,
    textAlign: "center",
  },
  formContainer: {
    width: "100%",
  },
  ratingLabel: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "600",
    color: "#222",
    alignSelf: "center",
  },
  primaryButton: {
    backgroundColor: "#E40046",
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  errorText: {
    color: "red",
    fontSize: 13,
    marginTop: 4,
    marginBottom: 10,
    paddingHorizontal: 4,
    textAlign: "center",
  },
  closeButton: {
    position: "absolute",
    top: 15,
    right: 15,
    zIndex: 10,
    padding: 8,
  },
});

export default ReviewModel;
