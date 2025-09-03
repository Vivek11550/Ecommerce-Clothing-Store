import { APP_BASE_PATH } from "@/libs/apis/api-path";
import { getL1Categories } from "@/libs/apis/api-public";
import { images } from "@/libs/static-assests";
import { CategoryResponseType } from "@/libs/types/common-types";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useDispatch } from "react-redux";

export default function L1categoriesSlider() {
  const dispatch = useDispatch();
  const [l1categories, setL1Categories] = useState<CategoryResponseType[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const getCategoriesTree = async () => {
      try {
        dispatch(showLoader());
        let res = await getL1Categories(controller);
        
        const response: {
          data: CategoryResponseType[];
          error: boolean;
          message: string;
        } = await res.json();
        const updatedCategories = response?.data.map((item) => {
          return {
            ...item,
            url: item?.slug ? `/${item.slug}` : "/",
          };
        });
        setL1Categories(updatedCategories);
        dispatch(hideLoader());
      } catch (e: unknown) {
        dispatch(hideLoader());
      }
    };

    getCategoriesTree();
    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [dispatch]);

  return (
    <View style={styles.container}>
      <FlatList
        data={l1categories}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => item._id + index}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/${item.slug}`)}
            style={styles.card}
          >
            {item.picture ? (
              <Image
                source={{
                  uri: `${APP_BASE_PATH}/${item.picture.replace(/\\/g, "/")}`,
                }}
                style={styles.image}
              />
            ) : (
              <View style={styles.logoWrapper}>
                <images.LogoSVG width={63} height={63} />
              </View>
            )}

            <Text style={styles.text}>{item.label}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderRadius: 5,
    width: "100%",
    justifyContent: "center",
  },
  listContainer: {
    paddingHorizontal: 16,
  },
  card: {
    alignItems: "center",
    marginRight: 24,
  },
  image: {
    width: 65,
    height: 65,
    borderRadius: 40,
    resizeMode: "cover",
  },
  text: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: "500",
    color: "#2c043a",
  },
  logoWrapper: {
    borderWidth: 1,
    borderColor: "#E5E4E2",
    borderRadius: 40,
    alignSelf: "flex-start",
    boxSizing: "border-box",
  },
});
