import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import Colors from "../constants/Colors";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";
import AsyncStorage from "@react-native-async-storage/async-storage";

type SplashScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "Splash"
>;

export default function SplashScreen() {
  const navigation = useNavigation<SplashScreenNavigationProp>();

  useEffect(() => {
    const navigateToLogin = async () => {
      try {
        // Đợi 2 giây để hiển thị splash screen
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Chỉ xóa các key liên quan đến authentication, giữ lại cache
        await AsyncStorage.removeItem("token");
        await AsyncStorage.removeItem("userInfo");
        await AsyncStorage.removeItem("lastActiveTime");
        
        // Luôn luôn chuyển đến màn hình đăng nhập
        navigation.navigate("LoginScreen");
      } catch (error) {
        console.error("Error:", error);
        navigation.navigate("LoginScreen");
      }
    };

    navigateToLogin();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <View style={styles.logoLeft} />
        <View style={styles.logoRight}>
          <View style={styles.logoCircleTop} />
          <View style={styles.logoCircleBottom} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
  },
  logoContainer: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoLeft: {
    width: 40,
    height: 80,
    backgroundColor: "#00BCD4",
    borderRadius: 20,
  },
  logoRight: { gap: 8 },
  logoCircleTop: {
    width: 32,
    height: 32,
    backgroundColor: "#9C27B0",
    borderRadius: 16,
  },
  logoCircleBottom: {
    width: 32,
    height: 32,
    backgroundColor: "#2196F3",
    borderRadius: 16,
  },
});
