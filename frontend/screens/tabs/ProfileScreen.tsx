import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Modal,
  ScrollView,
  SafeAreaView,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { Settings, ArrowLeft, LogOut, Edit3 } from "lucide-react-native";
import { useFocusEffect } from "@react-navigation/native";
import { RefreshControl } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "../../constants/Colors";
import { useNavigation } from "@react-navigation/native";
import { API_BASE_URL } from "../../config/ipConfig";
// removed FlatList since we only show totals here

export default function ProfileScreen() {
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  // responsive avatar/banner sizing
  const avatarSize = Math.min(140, Math.max(80, Math.round(width * 0.28)));
  const avatarWrapper = avatarSize + 8; // border + padding
  const bannerHeight = Math.max(140, Math.round(width * 0.34));
  const [modalVisible, setModalVisible] = useState(false);
  const [user, setUser] = useState<any>(null);

  const [refreshing, setRefreshing] = useState(false);

  const loadUser = async () => {
    const storedUser = await AsyncStorage.getItem("userInfo");
    if (storedUser) setUser(JSON.parse(storedUser));
  };

  const [bookings, setBookings] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);

  const fetchBookingsAndFavorites = async (userId?: string) => {
    try {
      const id = userId || user?._id;
      if (!id) return;
      const [bkRes, favRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/bookings/${id}`),
        axios.get(`${API_BASE_URL}/favorites/${id}`),
      ]);
      setBookings(bkRes.data || []);
      setFavorites(favRes.data || []);
    } catch (err) {
      console.error("Error loading bookings/favorites:", err);
    }
  };

  // Reload when screen focused (so after edit profile we get fresh data)
  useFocusEffect(
    useCallback(() => {
      (async () => {
        await loadUser();
        const stored = await AsyncStorage.getItem("userInfo");
        const u = stored ? JSON.parse(stored) : user;
        await fetchBookingsAndFavorites(u?._id);
      })();
    }, [])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    const stored = await AsyncStorage.getItem("userInfo");
    const u = stored ? JSON.parse(stored) : user;
    await loadUser();
    await fetchBookingsAndFavorites(u?._id);
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  // 🔹 Đăng xuất
  const handleLogout = async () => {
    await AsyncStorage.removeItem("userInfo");
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("lastActiveTime");
    setModalVisible(false);
    navigation.reset({
      index: 0,
      routes: [{ name: "LoginScreen" as never }],
    });
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ marginTop: 100, textAlign: "center" }}>
          Loading profile...
        </Text>
      </SafeAreaView>
    );
  }

  const info = user.profile_info || {};

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>PROFILE</Text>
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <Settings size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Body */}
      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}>
        {/* Banner + Avatar */}
        <View style={[styles.bannerModern, { height: bannerHeight }]}>
          <LinearGradient
            colors={[Colors.primary, Colors.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />

          <View style={styles.bannerContent}>
            <View
              style={[
                styles.profileImageWrapper,
                {
                  width: avatarWrapper,
                  height: avatarWrapper,
                  borderRadius: avatarWrapper / 2,
                  top: Math.round(bannerHeight - avatarWrapper / 2),
                },
              ]}
            >
              <Image
                source={{ uri: info.avatar_url || "https://default-avatar.jpg" }}
                style={[
                  styles.profileImage,
                  { width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2 },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Name, location and stats */}
        <View style={[styles.profileSummary, { marginTop: Math.round(avatarWrapper / 2) + 8 }]}>
          <Text style={styles.name}>{info.full_name || "Unknown"}</Text>
          <Text style={styles.location}>{info.location || "No location"}</Text>

          <View style={styles.statsRowTwo}>
            <View style={styles.statItemTwo}>
              <Text style={styles.statNumber}>{bookings.length ?? 0}</Text>
              <Text style={styles.statLabel}>Bookings</Text>
            </View>
            <View style={styles.statItemTwo}>
              <Text style={styles.statNumber}>{favorites.length ?? 0}</Text>
              <Text style={styles.statLabel}>Favorites</Text>
            </View>
          </View>
        </View>

        {/* Totals for bookings & favorites are shown above in stats. We fetch lists only to compute counts. */}

        {/* Info card */}
        <View style={styles.infoContainerModern}>
          <View style={styles.infoRowModern}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{user.email || "N/A"}</Text>
          </View>
          <View style={styles.infoRowModern}>
            <Text style={styles.infoLabel}>Full name</Text>
            <Text style={styles.infoValue}>{info.full_name || "N/A"}</Text>
          </View>
          <View style={styles.infoRowModern}>
            <Text style={styles.infoLabel}>Phone</Text>
            <Text style={styles.infoValue}>{info.phone || "N/A"}</Text>
          </View>
          <View style={styles.infoRowModern}>
            <Text style={styles.infoLabel}>Location</Text>
            <Text style={styles.infoValue}>{info.location || "N/A"}</Text>
          </View>
          <View style={styles.infoRowModern}>
            <Text style={styles.infoLabel}>Address</Text>
            <Text style={styles.infoValue}>{info.address || "N/A"}</Text>
          </View>
          <View style={styles.infoRowModern}>
            <Text style={styles.infoLabel}>Member since</Text>
            <Text style={styles.infoValue}>{info.member_since || "-"}</Text>
          </View>
        </View>

        {/* Quick actions */}
        <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
          <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate("EditProfile" as never) }>
            <Edit3 size={18} color={Colors.primary} />
            <Text style={styles.actionText}>Edit profile</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal Settings */}
      <Modal visible={modalVisible} transparent animationType="fade">
  <View style={styles.modalOverlay}>
    <View style={styles.modalBox}>
      <Text style={styles.modalTitle}>Settings</Text>

      {/* 🟣 Ngôn ngữ */}
      <TouchableOpacity style={styles.modalItem}>
        <Image
          source={{
            uri: "https://cdn-icons-png.flaticon.com/512/484/484582.png",
          }}
          style={{ width: 20, height: 20 }}
        />
        <Text style={styles.modalText}>Language</Text>
      </TouchableOpacity>

      {/* 🟣 Cài đặt hệ thống */}
      <TouchableOpacity style={styles.modalItem}>
        <Image
          source={{
            uri: "https://cdn-icons-png.flaticon.com/512/3524/3524636.png",
          }}
          style={{ width: 20, height: 20 }}
        />
        <Text style={styles.modalText}>System Settings</Text>
      </TouchableOpacity>

      {/* 🔴 Logout */}
      <TouchableOpacity
        style={[styles.modalItem, styles.logoutItem]}
        onPress={handleLogout}
      >
        <LogOut size={18} color="#e74c3c" />
        <Text style={[styles.modalText, { color: "#e74c3c" }]}>Logout</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => setModalVisible(false)}
      >
        <Text style={styles.closeText}>Close</Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal>

    </SafeAreaView>
  );
}

// ======================================================================
//                              STYLES
// ======================================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // 🔹 HEADER
  header: {
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 8,
  },
  headerTitle: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: "700",
  },

  // 🔹 BANNER
  banner: {
    height: 220,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.primary + "15",
  },
  bannerImage: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.2,
  },

  // 🔹 AVATAR
  profileImageWrapper: {
    position: "absolute",
    bottom: -40,
    borderRadius: 85,
    borderWidth: 4,
    borderColor: Colors.white,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  profileImage: {
    width: 140,
    height: 140,
  },
  editButton: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: Colors.primary,
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },

  // 🔹 INFO
  infoContainer: {
    alignItems: "center",
    marginTop: 90,
    paddingHorizontal: 20,
    paddingBottom: 60,
  },
  name: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  location: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: 24,
    fontWeight: "500",
  },

  infoBox: {
    width: "100%",
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  label: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: "700",
    marginTop: 16,
    letterSpacing: 0.3,
  },
  value: {
    color: Colors.text,
    fontSize: 16,
    marginTop: 6,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    fontWeight: "500",
  },

  // 🔹 MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    backgroundColor: Colors.white,
    width: "85%",
    maxWidth: 400,
    borderRadius: 16,
    padding: 24,
    alignItems: "flex-start",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.primary,
    alignSelf: "flex-start",
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  modalItem: {
    width: "100%",
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  modalText: {
    fontSize: 16,
    color: Colors.text,
    fontWeight: "500",
  },
  logoutItem: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    width: "100%",
    paddingTop: 14,
  },
  closeButton: {
    marginTop: 24,
    alignSelf: "flex-end",
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 10,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  closeText: {
    color: Colors.white,
    fontWeight: "700",
    fontSize: 16,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: Colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionText: {
    marginLeft: 8,
    color: Colors.text,
    fontWeight: "700",
  },
  /* Modern profile styles */
  bannerModern: {
    height: 180,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    overflow: 'visible',
  },
  bannerContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileSummary: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 12,
  },
  statsRowTwo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '60%',
    marginTop: 12,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statItemTwo: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
    width: '100%',
    justifyContent: 'center',
  },
  primaryAction: {
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  primaryActionText: { color: Colors.white, fontWeight: '700' },
  secondaryAction: {
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  secondaryActionText: { color: Colors.text, fontWeight: '700' },
  infoContainerModern: {
    marginTop: 18,
    marginHorizontal: 20,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoRowModern: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.background,
  },
  infoLabel: { color: Colors.textSecondary, fontWeight: '600' },
  infoValue: { color: Colors.text, fontWeight: '700' },
  sectionBlock: {
    marginTop: 18,
    paddingLeft: 20,
  },
  sectionTitleSmall: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 8,
  },
  emptySmall: {
    color: Colors.textSecondary,
    paddingVertical: 8,
    paddingLeft: 4,
  },
  smallCard: {
    width: 140,
    marginRight: 12,
    backgroundColor: Colors.white,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  smallCardImage: {
    width: '100%',
    height: 90,
    resizeMode: 'cover',
  },
  smallCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  smallCardSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    paddingHorizontal: 8,
    paddingBottom: 10,
  },
});
