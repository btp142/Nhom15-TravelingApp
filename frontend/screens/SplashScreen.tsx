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
    const checkAuth = async () => {
      try {
        // Kiểm tra xem có token đã lưu không
        const token = await AsyncStorage.getItem("token");
        const lastActiveTime = await AsyncStorage.getItem("lastActiveTime");
        
        // Đợi ít nhất 2 giây để hiển thị splash screen
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        if (token) {
          // Kiểm tra thời gian không hoạt động (30 phút = 1800000 ms)
          const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 phút
          const now = Date.now();
          
          if (lastActiveTime) {
            const timeSinceLastActive = now - parseInt(lastActiveTime);
            
            if (timeSinceLastActive > SESSION_TIMEOUT) {
              // Quá 30 phút không hoạt động -> tự động đăng xuất
              console.log("Session expired - auto logout");
              await AsyncStorage.removeItem("token");
              await AsyncStorage.removeItem("userInfo");
              await AsyncStorage.removeItem("lastActiveTime");
              navigation.navigate("LoginScreen");
              return;
            }
          }
          
          // Cập nhật thời gian hoạt động
          await AsyncStorage.setItem("lastActiveTime", now.toString());
          
          // Có token và chưa hết hạn -> tự động đăng nhập, chuyển đến Home
          navigation.reset({
            index: 0,
            routes: [{ name: "Tabs" as never }],
          });
        } else {
          // Không có token -> chuyển đến màn hình login
          navigation.navigate("LoginScreen");
        }
      } catch (error) {
        console.error("Error checking auth:", error);
        // Lỗi -> chuyển đến login để an toàn
        navigation.navigate("LoginScreen");
      }
    };

    checkAuth();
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
