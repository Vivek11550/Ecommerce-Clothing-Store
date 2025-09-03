import { getGalleryImages } from "@/libs/apis/api-public";
import { showErrorToast } from "@/libs/helper";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { AxiosError } from "axios";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ImageViewer from "react-native-image-zoom-viewer";
import Modal from "react-native-modal";
import { useDispatch } from "react-redux";
import type { GalleryDataField } from "../../libs/types/common-types";

const { width } = Dimensions.get("window");
const ITEM_SIZE = (width - 40) / 3;

const GalleryScreen = () => {
  const dispatch = useDispatch();
  const [pictures, setPictures] = useState<GalleryDataField[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const fetchGallery = async () => {
      try {
        dispatch(showLoader());
        const response = await getGalleryImages(controller);
        const data = response.data as GalleryDataField[];
        const formatted = data?.map((image: GalleryDataField) => ({
          ...image,
          pictures:
            `${process.env.EXPO_PUBLIC_APP_BACKEND_PUBLIC_PATH}/${image.pictures}`.replace(
              /\\/g,
              "/"
            ),
        }));
        setPictures(formatted);
      } catch (error: unknown) {
        showErrorToast(
          "Error fetching gallery: " + (error as AxiosError).message
        );
      } finally {
        dispatch(hideLoader());
      }
    };

    fetchGallery();
  }, []);

  const openViewer = useCallback(
    (index: number) => {
      if (selectedIndex !== index || !visible) {
        setSelectedIndex(index);
        setVisible(true);
      }
    },
    [selectedIndex, visible]
  );

 const displayedPictures = useMemo(() => {
  const rows = Math.floor(pictures.length / 3);
  const numberOfVisiblePictures = rows * 3;
  return pictures.slice(0, numberOfVisiblePictures);
}, [pictures]);

  const rows = useMemo(() => {
    const result = [];
    for (let i = 0; i < displayedPictures.length; i += 3) {
      result.push(displayedPictures.slice(i, i + 3));
    }
    return result;
  }, [displayedPictures]);

  const renderGrid = () => (
    <View style={styles.gridContainer}>
      {rows.map((row, rowIndex) => (
        <View style={styles.row} key={rowIndex + "" + row[0]}>
          {row.map((item, colIndex) => (
            <TouchableOpacity
              key={colIndex}
              onPress={() => openViewer(rowIndex * 3 + colIndex)}
            >
              <Image source={{ uri: item.pictures }} style={styles.image} />
            </TouchableOpacity>
          ))}
        </View>
      ))}
    </View>
  );

  const renderThumbnail = useCallback(
    ({ item, index }: { item: GalleryDataField; index: number }) => (
      <TouchableOpacity onPress={() => setSelectedIndex(index)}>
        <Image
          source={{ uri: item.pictures }}
          style={[
            styles.thumbnail,
          ]}
        />
      </TouchableOpacity>
    ),
    []
  );

  const FooterComponent = useCallback(() => {
    return (
      <View style={styles.thumbnailContainer}>
        <FlatList
          horizontal
          data={pictures}
          keyExtractor={(_item, index) => index.toString()}
          renderItem={renderThumbnail}
          contentContainerStyle={{ paddingHorizontal: 10 }}
          showsHorizontalScrollIndicator={false}
        />
      </View>
    );
  }, [pictures, renderThumbnail]);

  if (!pictures.length) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        OUR <Text style={{ fontWeight: "bold" }}>GALLERY</Text>
      </Text>

      {renderGrid()}

      <Modal
        isVisible={visible}
        onBackdropPress={() => setVisible(false)}
        style={{ margin: 0 , paddingTop:10}}
      >
        <ImageViewer
          imageUrls={pictures.map((p) => ({ url: p.pictures }))}
          index={selectedIndex}
          onSwipeDown={() => setVisible(false)}
          enableSwipeDown
          renderFooter={() => <FooterComponent />}
        />
        <TouchableOpacity
          style={{
            position: "absolute",
            top: 38,
            right: 20,
            zIndex: 10,
            backgroundColor: "rgba(2, 2, 2, 0.6)",
            padding: 10,
            borderRadius: 20,
          }}
          onPress={() => setVisible(false)}
        >
          <Text style={{ color: "#fff", fontSize: 18 }}>✕</Text>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
    height: 100,
  },
  closeArea: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  fullImage: {
    width: "100%",
    height: "80%",
    zIndex: 2,
  },
  gridContainer: {
    padding: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 5,
    marginBottom: 5,
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
    margin: 8,
  },
  title: {
    fontSize: 20,
    marginTop: 20,
    textAlign: "center",
    marginBottom: 10,
  },
  image: {
    width: ITEM_SIZE,
    height: ITEM_SIZE * 1.2,
    borderRadius: 8,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  thumbnailContainer: {
    paddingVertical: 20,
    paddingBottom: 50,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  thumbnail: {
    width: 50,
    height: 60,
    marginHorizontal: 5,
    borderRadius: 4,
  },
});

export default GalleryScreen;
