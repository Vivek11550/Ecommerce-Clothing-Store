import ReviewModel from "@/components/models/review-model";
import { downloadBill } from "@/libs/apis/api-user";
import { ORDER_STATUS } from "@/libs/constants";
import {
  getErrorMessage,
  getFormattedDate,
  showErrorToast,
  showSuccessToast,
} from "@/libs/helper";
import { UserOrderType } from "@/libs/types/user-types";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { AxiosError } from "axios";
import * as FileSystem from "expo-file-system";
// import * as MediaLibrary from "expo-media-library";
import { Link, RelativePathString, useRouter } from "expo-router";
import React, { useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useDispatch } from "react-redux";
import OrderStatusIcon from "./order-status-icon";

// import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from "expo-media-library";
import { Platform } from "react-native";
import RNFS from "react-native-fs";

export default function RenderOrderItem({
  order,
  index,
}: {
  order: UserOrderType;
  index: number;
}) {
  const router = useRouter();
  const [openReview, setOpenReview] = useState<boolean>(false);
  const dispatch = useDispatch();
  const [ProductId, setProductId] = useState<string>("");

  // const getInvoice = async (orderId: string) => {
  //   try {
  //     dispatch(showLoader());

  //     const response = await downloadBill(orderId);
  //     const base64String = response?.data;
  //     console.log("base64String ", base64String);
  //     const fileName = response?.data?.fileName || `${orderId}.pdf`;

  //     if (!base64String) {
  //       throw new Error("Invoice base64 data missing.");
  //     }

  //     const fileUri = FileSystem.documentDirectory + fileName;
  //     console.log("fileUri ", fileUri);

  //     await FileSystem.writeAsStringAsync(fileUri, base64String, {
  //       encoding: FileSystem.EncodingType.Base64,
  //     });

  //     const fileInfo = await FileSystem.getInfoAsync(fileUri);
  //     if (!fileInfo.exists) {
  //       throw new Error("Failed to write PDF file.");
  //     }

  //     // Request permission
  //     // const { status } = await MediaLibrary.requestPermissionsAsync();
  //     if (status !== "granted") {
  //       showErrorToast("Permission to access media library was denied.");
  //       return;
  //     }

  //     showSuccessToast("Invoice saved to gallery.");
  //   } catch (e) {
  //     showErrorToast(getErrorMessage(e as AxiosError));
  //   } finally {
  //     dispatch(hideLoader());
  //   }
  // };

  // const getInvoice = async (orderId: string) => {
  //   try {
  //     dispatch(showLoader());

  //     const fileName = `${orderId}.pdf`;
  //     const downloadUrl = await downloadBill(orderId);
  //     console.log("downloadUrl ", downloadUrl);
  //     const downloadDest = `${RNFS.DocumentDirectoryPath}/${fileName}`;

  //     // 🔽 Download PDF to app storage
  //     const result = await RNFS.downloadFile({
  //       fromUrl: downloadUrl,
  //       toFile: downloadDest,
  //       // Optional header to force file type
  //       headers: {
  //         Accept: "application/pdf",
  //       },
  //     }).promise;

  //     if (result.statusCode !== 200) {
  //       throw new Error(
  //         `Failed to download invoice. Status code: ${result.statusCode}`
  //       );
  //     }

  //     // ✅ Check file exists
  //     const fileExists = await RNFS.exists(downloadDest);
  //     if (!fileExists) throw new Error("Downloaded file not found");

  //     // 📸 Request media access
  //     const { status } = await MediaLibrary.requestPermissionsAsync();
  //     if (status !== "granted") {
  //       showErrorToast("Permission to access media library was denied.");
  //       return;
  //     }

  //     // 📂 Save to gallery or Downloads
  //     const asset = await MediaLibrary.createAssetAsync(downloadDest);
  //     await MediaLibrary.createAlbumAsync("Download", asset, false);

  //     showSuccessToast("Invoice saved to Downloads.");
  //   } catch (e) {
  //     console.error("Invoice error:", e);
  //     showErrorToast(getErrorMessage(e));
  //   } finally {
  //     dispatch(hideLoader());
  //   }
  // };

  if (!order?._id) {
    return null;
  }

  return (
    <>
      <Link
        href={`/order-details?orderId=${order.orderId}` as RelativePathString}
      >
        <View style={styles.card} key={index}>
          <Text style={styles.orderId}>#{order.orderId}</Text>
          <OrderStatusIcon status={order.currentStatus} />

          {order?.orderItems?.length
            ? order?.orderItems?.map((product, i) => (
                <View style={styles.productRow} key={product._id + " " + i}>
                  <Image
                    source={{
                      uri:
                        `${process.env.EXPO_PUBLIC_APP_BASE_PATH ?? ""}`.replace(
                          /\/$/,
                          ""
                        ) +
                        "/" +
                        `${product?.picture ?? ""}`.replace(/^\//, ""),
                    }}
                    style={styles.image}
                    resizeMode="cover"
                  />
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={2} style={styles.productTitle}>
                      {product?.title}
                    </Text>
                    <Text style={styles.priceText}>
                      Quantity - {product?.quantity} | ₹
                      {product?.mrp.toFixed(2)}
                    </Text>
                  </View>
                  {order.currentStatus === ORDER_STATUS.DELIVERED ? (
                    <TouchableOpacity
                      style={styles.reviewBtn}
                      onPress={() => {
                        setOpenReview(true);
                        setProductId(product.productId);
                      }}
                    >
                      <Text style={styles.reviewBtnText}>Review</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              ))
            : null}

          <View style={styles.buttonRow}>
            <Text style={styles.dateText}>
              {getFormattedDate(order.orderDate)}
            </Text>
            <TouchableOpacity
              style={styles.invoiceBtn}
              // onPress={() => getInvoice(order?.orderId)}
            >
              <Text style={styles.invoiceBtnText}>Get invoice</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Link>
      {/* </TouchableOpacity> */}

      <ReviewModel
        isVisible={openReview}
        productId={ProductId}
        onClose={() => setOpenReview(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 10,
    marginBottom: 16,
    width: "100%",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  dateText: {
    fontSize: 12,
    color: "#888",
    textAlignVertical: "center",
  },
  orderId: {
    fontWeight: "600",
    marginBottom: 8,
    fontSize: 12,
  },
  productRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    marginBottom: 12,
    marginTop: 5,
  },
  image: {
    width: 50,
    height: 70,
    borderRadius: 8,
    backgroundColor: "#eee",
  },
  productTitle: {
    fontSize: 14,
    fontWeight: "500",
  },
  priceText: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  invoiceBtn: {
    backgroundColor: "#ff2c68",
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  invoiceBtnText: {
    color: "#fff",
    fontWeight: "600",
  },
  reviewBtn: {
    borderWidth: 1,
    borderColor: "#ff2c68",
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  reviewBtnText: {
    color: "#ff2c68",
    fontWeight: "600",
  },
});
