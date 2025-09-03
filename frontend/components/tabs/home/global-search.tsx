import { getGlobalSearchOpt } from "@/libs/apis/api-public";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { RelativePathString, router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Searchbar } from "react-native-paper";
import { useDispatch } from "react-redux";

export interface SearchOptionType {
  label: string;
  url: string;
}

const GlobalSearch = ({ filter }: { filter?: string }) => {
  const dispatch = useDispatch();
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<SearchOptionType[]>([]);
  const [filtered, setFiltered] = useState<SearchOptionType[]>([]);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const fetchOptions = async () => {
      try {
        dispatch(showLoader());
        const response = await getGlobalSearchOpt(controller);
        let data: SearchOptionType[] = response.data;
        if (filter) {
          data = data.filter((item) => item.url.includes(filter));
        }
        setOptions(data);
        setFiltered(data);
      } catch (err) {
        console.log("Search error:", err);
      } finally {
        dispatch(hideLoader());
      }
    };

    fetchOptions();
    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (query.trim() === "") {
      setFiltered([]);
    } else {
      const q = query.toLowerCase();
      setFiltered(options.filter((opt) => opt.label.toLowerCase().includes(q)));
    }
  }, [query, options]);

  const handleSelect = (option: SearchOptionType) => {
    setQuery("");
    setFiltered([]);
    setFocused(false);
    Keyboard.dismiss();
    router.push(option.url as RelativePathString);
  };

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Search your Product"
        onChangeText={setQuery}
        placeholderTextColor="#888"
        value={query}
        onFocus={() => setFocused(true)}
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 10,
          borderWidth: 1,
          borderColor: "#ccc",
        }}
        inputStyle={{ color: "grey" }}
        iconColor="grey"
      />

      {focused || query.length > 0 ? (
        <View style={[{ borderWidth: 1 }, styles.dropdown]}>
          <FlatList
            data={filtered}
            keyExtractor={(item, index) => `${item.url}-${index}`}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => handleSelect(item)}
                style={styles.resultItem}
              >
                <Text>{item.label}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      ) : null}
    </View>
  );
};

export default GlobalSearch;

const styles = StyleSheet.create({
  container: {
    marginLeft:12,
    marginRight:12,
    marginTop:15,
    marginBottom:15,
    zIndex: 100,
  },

  dropdown: {
    backgroundColor: "white",

    borderColor: "#ccc",
    borderRadius: 10,
    marginTop: 2,
    maxHeight: 200,
  },
  resultItem: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  empty: {
    textAlign: "center",
    padding: 10,
    color: "#888",
  },
});
