import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
  Image,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import { useRoute, RouteProp, useNavigation } from "@react-navigation/native";
import Colors from "../constants/Colors";
import { RootStackParamList } from "../types";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../config/ipConfig";
import {
  ArrowLeft,
  FileText,
  MessageCircle,
  CreditCard,
  CheckCircle,
  Clock,
} from "lucide-react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

type BookingDetailRouteProp = RouteProp<
  RootStackParamList,
  "BookingDetailScreen"
>;

export default function BookingDetailScreen() {
  const route = useRoute<BookingDetailRouteProp>();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const bookingParam = route.params?.booking;
  const bookingId = route.params?.bookingId;

  const [booking, setBooking] = useState<any | null>(bookingParam || null);
  const [loading, setLoading] = useState(!bookingParam);
  const [error, setError] = useState<string | null>(null);
  const [userReviewed, setUserReviewed] = useState<boolean>(false);
  
  // Re-fetch booking when screen gains focus to pick up changes (e.g. reviewed flag)
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      if (!bookingId) return;
      // fetch latest booking
      (async () => {
        try {
          const res = await axios.get(`${API_BASE_URL}/bookings/${bookingId}`);
          setBooking(res.data);
        } catch (err) {
          // ignore silent fetch errors here
        }
      })();
    });

    return unsubscribe;
  }, [navigation, bookingId]);

  useEffect(() => {
    if (booking) return; // already have data

    if (!bookingId) {
      setError("Booking id không hợp lệ.");
      setLoading(false);
      return;
    }

    const fetchBooking = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE_URL}/bookings/${bookingId}`);
        setBooking(res.data);
      } catch (err) {
        console.error("Error fetching booking detail:", err);
        setError("Không thể tải chi tiết booking.");
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [booking, bookingId]);

  // Check whether current user already reviewed this property
  useEffect(() => {
    const checkUserReviewed = async () => {
      try {
        const propId = prop?._id || prop?.id;
        if (!propId) return;
        const token = await AsyncStorage.getItem("token");
        if (!token) return;
        const res = await axios.get(
          `${API_BASE_URL}/properties/${propId}/reviews/me`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setUserReviewed(!!res.data?.reviewed);
      } catch (err) {
        // ignore errors (user may not be logged in)
      }
    };

    checkUserReviewed();
  }, [booking]);

  const formatDate = (d: any) => {
    if (!d) return "-";
    const dt = typeof d === "string" || typeof d === "number" ? new Date(d) : d;
    return dt.toLocaleDateString();
  };

  const formatCurrency = (n: any) => {
    if (n == null) return "$0.00";
    return `$${Number(n).toFixed(2)}`;
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "red" }}>{error}</Text>
      </View>
    );
  }

  const prop = booking?.property || booking?.property_id || {};
  const image =
    prop.image_tag ||
    prop.images?.[0] ||
    "https://cdn-icons-png.flaticon.com/512/888/888879.png";

  const getStatusColor = (status: string | undefined) => {
    if (!status) return Colors.text;
    const s = status.toLowerCase();
    if (s.includes("success") || s.includes("paid") || s.includes("completed"))
      return Colors.success;
    if (s.includes("pending") || s.includes("processing")) return "#FF9800"; // orange
    if (s.includes("fail") || s.includes("cancel") || s.includes("rejected"))
      return Colors.error;
    return Colors.text;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={async () => {
              if (!bookingId) return;
              setLoading(true);
              try {
                const res = await axios.get(`${API_BASE_URL}/bookings/${bookingId}`);
                setBooking(res.data);
              } catch (err) {
                // ignore
              } finally {
                setLoading(false);
              }
            }}
            colors={[Colors.primary]}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <ArrowLeft size={22} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Booking detail</Text>
        </View>

        {/* Image banner */}
        <Image source={{ uri: image }} style={styles.banner} />

        <View style={styles.content}>
          {/* Summary card */}
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={styles.propertyTitle}>
                  {prop.name || prop.title || "Unknown property"}
                </Text>
                <Text style={styles.location}>
                  {prop.location?.city
                    ? `${prop.location.city}, ${prop.location.country}`
                    : prop.location || "Unknown location"}
                </Text>
              </View>
              <View style={styles.priceBlock}>
                <Text style={styles.priceLarge}>
                  {formatCurrency(
                    booking?.total_amount || prop.price || prop.price_per_night
                  )}
                </Text>
                <Text style={styles.perNight}>Total</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Ref</Text>
              <Text style={styles.infoValue}>
                {booking?.ref_number || booking?._id}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Dates</Text>
              <Text style={styles.infoValue}>
                {formatDate(booking?.dates?.check_in)} →{" "}
                {formatDate(booking?.dates?.check_out)}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Guests</Text>
              <Text style={styles.infoValue}>{booking?.guests ?? "-"}</Text>
            </View>
          </View>

          {/* Payment details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment</Text>

            {/* Two-column row for Method and Status, evenly spaced */}
            <View style={styles.paymentRow}>
              <View style={styles.paymentItem}>
                <View style={styles.paymentItemRow}>
                  <CreditCard
                    size={18}
                    color={Colors.text}
                    style={{ marginRight: 8 }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Method</Text>
                    <Text style={styles.value}>
                      {booking?.payment_method || booking?.paymentMethod || "-"}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.paymentItem}>
                <View style={styles.paymentItemRow}>
                  {/* status icon */}
                  <CheckCircle
                    size={18}
                    color={getStatusColor(
                      booking?.payment_status || booking?.status
                    )}
                    style={{ marginRight: 8 }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Status</Text>
                    <Text
                      style={[
                        styles.value,
                        {
                          color: getStatusColor(
                            booking?.payment_status || booking?.status
                          ),
                        },
                      ]}
                    >
                      {booking?.payment_status || booking?.status || "-"}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.amountRow}>
              <Text style={styles.label}>Amount paid</Text>
              <Text style={[styles.value, { fontWeight: "800" }]}>
                {formatCurrency(booking?.total_amount)}
              </Text>
            </View>

            <TouchableOpacity style={styles.pdfButton}>
              <FileText
                size={16}
                color={Colors.text}
                style={{ marginRight: 8 }}
              />
              <Text style={styles.pdfText}>Download receipt (PDF)</Text>
            </TouchableOpacity>
          </View>

          {/* Actions */}
          <View style={{ marginTop: 16 }}>
            <TouchableOpacity
              style={styles.actionPrimary}
              onPress={() =>
                navigation.navigate("PropertyDetailsScreen", {
                  id: String(prop._id || prop.id),
                })
              }
            >
              <Text style={styles.actionPrimaryText}>View property</Text>
            </TouchableOpacity>

            <View style={{ height: 12 }} />

            {/* Show Write Review button when booking is completed/successful and not yet reviewed */}
            {(
              (booking?.payment_status || booking?.status || "")
                .toString()
                .toLowerCase()
                .includes("success") ||
              (booking?.payment_status || booking?.status || "")
                .toString()
                .toLowerCase()
                .includes("completed")
            ) && !booking?.reviewed && !userReviewed ? (
              <TouchableOpacity
                style={[styles.actionPrimary, { backgroundColor: Colors.primary }]}
                onPress={() =>
                  navigation.navigate("WriteReview", {
                    bookingId: String(booking._id || bookingId),
                    propertyId: String(prop._id || prop.id),
                  })
                }
              >
                <Text style={[styles.actionPrimaryText, { color: "#fff" }]}>Write review</Text>
              </TouchableOpacity>
            ) : null}

            <View style={{ height: 12 }} />

            <TouchableOpacity
              style={styles.actionOutline}
              onPress={() => {
                /* message host - placeholder */
              }}
            >
              <MessageCircle
                size={16}
                color={Colors.primary}
                style={{ marginRight: 8 }}
              />
              <Text style={styles.actionOutlineText}>Message host</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: { padding: 6, marginRight: 12 },
  headerTitle: { fontSize: 18, fontWeight: "800", color: Colors.text },
  banner: { width: "100%", height: 200, resizeMode: "cover" },
  content: { padding: 16 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  propertyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: 4,
  },
  location: { color: Colors.textSecondary, fontSize: 13, marginBottom: 4 },
  priceBlock: { alignItems: "flex-end" },
  priceLarge: { fontSize: 20, fontWeight: "900", color: Colors.primary },
  perNight: { fontSize: 12, color: Colors.textSecondary },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: 12 },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  infoLabel: { color: Colors.textSecondary, fontWeight: "600" },
  infoValue: { color: Colors.text, fontWeight: "800" },
  section: {
    marginTop: 16,
    padding: 16,
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: 12,
  },
  label: { color: Colors.textSecondary },
  value: { color: Colors.text, fontWeight: "700" },
  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  paymentItem: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    minHeight: 64,
    justifyContent: "center",
  },
  paymentItemRow: { flexDirection: "row", alignItems: "center" },
  amountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  pdfButton: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  pdfText: { color: Colors.text, fontWeight: "700" },
  actionPrimary: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  actionPrimaryText: { color: Colors.white, fontWeight: "800" },
  actionOutline: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.white,
  },
  actionOutlineText: { color: Colors.primary, fontWeight: "800" },
});
