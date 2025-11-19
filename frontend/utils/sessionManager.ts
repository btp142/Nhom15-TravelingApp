import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState, AppStateStatus } from "react-native";

/**
 * Session Manager - Quản lý tự động đăng xuất sau 30 phút không dùng app
 */

const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 phút

/**
 * Cập nhật thời gian hoạt động cuối cùng
 */
export const updateLastActiveTime = async () => {
  try {
    await AsyncStorage.setItem("lastActiveTime", Date.now().toString());
  } catch (error) {
    console.error("Error updating lastActiveTime:", error);
  }
};

/**
 * Kiểm tra session có còn hợp lệ không
 * @returns true nếu session còn hợp lệ, false nếu đã hết hạn
 */
export const isSessionValid = async (): Promise<boolean> => {
  try {
    const token = await AsyncStorage.getItem("token");
    if (!token) return false;

    const lastActiveTime = await AsyncStorage.getItem("lastActiveTime");
    if (!lastActiveTime) return true; // Nếu chưa có thì cho qua

    const timeSinceLastActive = Date.now() - parseInt(lastActiveTime);
    return timeSinceLastActive <= SESSION_TIMEOUT;
  } catch (error) {
    console.error("Error checking session:", error);
    return false;
  }
};

/**
 * Xóa session và logout
 */
export const clearSession = async () => {
  try {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("userInfo");
    await AsyncStorage.removeItem("lastActiveTime");
  } catch (error) {
    console.error("Error clearing session:", error);
  }
};

/**
 * Setup listener để cập nhật lastActiveTime khi app active
 */
export const setupSessionManager = () => {
  let appStateSubscription: any;

  const handleAppStateChange = async (nextAppState: AppStateStatus) => {
    if (nextAppState === "active") {
      // App vừa được mở/focus
      const valid = await isSessionValid();
      if (valid) {
        // Session còn hợp lệ -> cập nhật thời gian
        await updateLastActiveTime();
      }
      // Nếu không hợp lệ, SplashScreen sẽ xử lý logout
    }
  };

  appStateSubscription = AppState.addEventListener(
    "change",
    handleAppStateChange
  );

  return () => {
    appStateSubscription?.remove();
  };
};
