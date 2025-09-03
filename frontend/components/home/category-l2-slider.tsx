import { APP_BASE_PATH } from "@/libs/apis/api-path";
import { images } from "@/libs/static-assests";
import {
  CustomCategoriesMenuProps,
  L2CategoryItem,
} from "@/libs/types/common-types";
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

export default function L2categoriesSlider({
  categoriesL2 = [],
  categoryL1Slug,
}: CustomCategoriesMenuProps) {
  const [l2Categories, setL2Categories] = useState<L2CategoryItem[]>([]);

  useEffect(() => {
    if (categoriesL2?.length) {
      setL2Categories(categoriesL2);
    }
  }, [categoriesL2]);

  return (
    <View style={styles.container}>
      <FlatList
        data={l2Categories}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => item._id + index}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              router.push(`/${categoryL1Slug}/${item.slug}`);
            }}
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
    borderRadius: 10,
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
