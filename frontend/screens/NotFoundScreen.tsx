import React from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";

type NotFoundScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "NotFound"
>;

export default function NotFoundScreen() {
  const navigation = useNavigation<NotFoundScreenNavigationProp>();

  return (
    <View style={styles.container}>
      <Text style={styles.text}>This screen doesn't exist.</Text>
      <TouchableOpacity
        style={styles.link}
        onPress={() => navigation.navigate("Splash")}
      >
        <Text>Go to home screen!</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    alignItems: "center", 
    justifyContent: "center", 
    padding: 32,
    backgroundColor: "#F5F5F5",
  },
  text: { 
    fontSize: 24, 
    fontWeight: "800",
    color: "#333",
    marginBottom: 12,
    textAlign: "center",
  },
  link: { 
    marginTop: 20, 
    paddingVertical: 16,
    paddingHorizontal: 32,
    backgroundColor: "#00BCD4",
    borderRadius: 12,
  },
});
