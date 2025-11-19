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
        // Đợi ít nhất 2 giây để hiển thị splash screen
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Lấy token và thông tin từ AsyncStorage
        const token = await AsyncStorage.getItem("token");
        const userInfo = await AsyncStorage.getItem("userInfo");
        const lastActiveTime = await AsyncStorage.getItem("lastActiveTime");
        
        // Nếu không có token hoặc userInfo -> yêu cầu đăng nhập
        if (!token || !userInfo) {
          console.log("No valid session - redirecting to login");
          await AsyncStorage.clear();
          navigation.navigate("LoginScreen");
          return;
        }
        
        // Kiểm tra session timeout (30 phút)
        const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 phút
        const now = Date.now();
        
        if (!lastActiveTime) {
          // Không có lastActiveTime -> session không hợp lệ
          console.log("No lastActiveTime - clearing session");
          await AsyncStorage.clear();
          navigation.navigate("LoginScreen");
          return;
        }
        
        const timeSinceLastActive = now - parseInt(lastActiveTime);
        
        if (timeSinceLastActive > SESSION_TIMEOUT) {
          // Quá 30 phút không hoạt động -> tự động đăng xuất
          console.log("Session expired after 30 minutes - auto logout");
          await AsyncStorage.clear();
          navigation.navigate("LoginScreen");
          return;
        }
        
        // Session còn hợp lệ -> cập nhật thời gian và chuyển đến Home
        await AsyncStorage.setItem("lastActiveTime", now.toString());
        console.log("Valid session - redirecting to home");
        navigation.reset({
          index: 0,
          routes: [{ name: "Tabs" as never }],
        });
      } catch (error) {
        console.error("Error checking auth:", error);
        // Có lỗi -> clear và yêu cầu đăng nhập lại
        await AsyncStorage.clear();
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
