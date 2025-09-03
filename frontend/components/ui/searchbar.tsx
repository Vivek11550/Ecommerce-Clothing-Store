import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";

export default function Searchbar () {
 
    const [query, setQuery] = useState("");

  return (
    <View style={styles.container}>
        <MaterialIcons name="search" size={24} color="grey" />
      <TextInput
        style={styles.input}
        placeholder="Search any Product"
        placeholderTextColor="#888"
        value={query}
        onChangeText={setQuery}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: 10,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#f0f0f0",
    flexDirection:"row",
    alignItems:"center",
    gap:7
    
  },
  input: {
    height: 40,
    fontSize: 16,
    color:"grey"
  },
});


