import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  StatusBar,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ArrowLeft, EllipsisVertical, Star } from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import Colors from "../../constants/Colors";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../types";
import {API_BASE_URL} from "../../config/ipConfig"

// const API_BASE_URL = "http://192.168.1.17:3002";

type BookingsScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "BookingsScreen"
>;

export default function BookingsScreen() {
  const navigation = useNavigation<BookingsScreenNavigationProp>();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 🔹 Gọi API khi mở màn hình
  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);

      const userInfoStr = await AsyncStorage.getItem("userInfo");
      if (!userInfoStr) {
        setError("Chưa đăng nhập.");
        setLoading(false);
        return;
      }

      const user = JSON.parse(userInfoStr);
      const res = await axios.get(`${API_BASE_URL}/bookings/${user._id}`);

      setBookings(res.data || []);
    } catch (err) {
      console.error("Error fetching bookings:", err);
      setError("Không thể tải danh sách booking.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchBookings();
    } catch (err) {
      // handled in fetchBookings
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Bookings</Text>
        <TouchableOpacity>
          <EllipsisVertical size={22} color={Colors.white} />
        </TouchableOpacity>
      </View>

      {/* Nội dung */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={{ marginTop: 10, color: Colors.textSecondary }}>
            Đang tải dữ liệu...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={{ color: "red" }}>{error}</Text>
        </View>
      ) : bookings.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No bookings yet</Text>
          <Text style={styles.emptySubtext}>
            Start exploring and your bookings will appear here
          </Text>
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const property = item.property_id || {};
            const img =
              property.image_tag ||
              "https://cdn-icons-png.flaticon.com/512/888/888879.png";
            const checkIn = new Date(item.dates.check_in).toLocaleDateString();
            const checkOut = new Date(
              item.dates.check_out
            ).toLocaleDateString();

            // If the property includes a reviews array, compute average the same way as PropertyDetailsScreen
            let displayRating = "4.5";
            if (Array.isArray(property.reviews) && property.reviews.length > 0) {
              const sum = property.reviews.reduce((s: number, r: any) => s + (Number(r.rating) || 0), 0);
              const avg = sum / property.reviews.length;
              displayRating = (Math.round(avg * 10) / 10).toFixed(1);
            } else {
              const rawRating = property.rating ?? property.avg_rating ?? item.rating ?? null;
              // normalize many possible formats: number, numeric-string, "4.5/5", etc.
              const parseNumericRating = (r: any) => {
                if (r == null) return null;
                if (typeof r === "number") return r;
                if (typeof r === "string") {
                  // replace comma decimal separators
                  const cleaned = r.replace(",", ".");
                  // try plain number parse first
                  const n = Number(cleaned);
                  if (!Number.isNaN(n)) return n;
                  // try to extract first float substring
                  const m = cleaned.match(/\d+(?:\.\d+)?/);
                  if (m) return Number(m[0]);
                }
                return null;
              };

              const numericRating = parseNumericRating(rawRating);
              if (numericRating != null && Number.isFinite(numericRating)) {
                displayRating = (Math.round(numericRating * 10) / 10).toFixed(1);
              }
            }

            return (
              <TouchableOpacity
                style={styles.card}
                onPress={() =>
                  // Điều hướng tới màn chi tiết booking (gửi toàn bộ object để tránh fetch endpoint không tồn tại)
                  navigation.navigate("BookingDetailScreen", { booking: item })
                }
              >
                <Image source={{ uri: img }} style={styles.image} />
                <View style={styles.cardContent}>
                  <Text style={styles.title}>
                    {property.name || "Unknown property"}
                  </Text>
                  <Text style={styles.location}>
                    {property.location?.city
                      ? `${property.location.city}, ${property.location.country}`
                      : "Unknown location"}
                  </Text>

                  <View style={styles.rowBetween}>
                    <Text style={styles.date}>
                      {checkIn} → {checkOut}
                    </Text>
                    <View style={styles.ratingContainer}>
                      <Star size={14} color={Colors.star} fill={Colors.star} />
                      <Text style={styles.ratingText}>{displayRating}</Text>
                    </View>
                  </View>

                  <Text style={styles.price}>
                    {item.total_amount
                      ? `$${item.total_amount}`
                      : property.price
                      ? `$${property.price}`
                      : "$0"}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          }}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.primary,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.white,
  },
  listContent: {
    padding: 20,
    paddingTop: 16,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  image: {
    width: 120,
    height: 120,
  },
  cardContent: {
    flex: 1,
    padding: 14,
    justifyContent: "space-between",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  location: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 6,
    fontWeight: "500",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  ratingText: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: "600",
  },
  date: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  price: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.primary,
    marginTop: 6,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 22,
  },
});
