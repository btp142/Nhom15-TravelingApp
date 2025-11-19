import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { ArrowLeft, FileText } from "lucide-react-native";
import Colors from "../constants/Colors";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";

type PaymentSuccessRouteProp = RouteProp<RootStackParamList, "PaymentSuccessScreen">;

export default function PaymentSuccessScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<PaymentSuccessRouteProp>();
  const booking = route.params?.booking || {};

  const getRefNumber = () => booking.ref_number || booking.refNumber || booking.ref || "-";
  const getPaymentMethod = () => booking.payment_method || booking.paymentMethod || "-";
  const getAmount = () => {
    const amt = booking.total_amount ?? booking.total ?? booking.amount ?? 0;
    return typeof amt === "number" ? `$${amt}` : `${amt}`;
  };
  const getDate = () => {
    const pd = booking.payment_date || booking.paymentDate || booking.createdAt || new Date();
    const d = typeof pd === "string" || typeof pd === "number" ? new Date(pd) : pd instanceof Date ? pd : new Date(pd);
    return d.toLocaleString();
  };
  const getPropertyTitle = () => booking.property?.title || booking.property_title || booking.propertyName || "-";

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ArrowLeft size={22} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Payment success</Text>
        </View>

        {/* Success Card */}
        <View style={styles.card}>
          {/* Icon */}
          <Image
            source={{
              uri: "https://cdn-icons-png.flaticon.com/512/190/190411.png",
            }}
            style={styles.successIcon}
          />

          {/* Title */}
          <Text style={styles.title}>Payment success!</Text>

          {/* Details */}
          <View style={styles.details}>
            <View style={styles.row}>
              <Text style={styles.label}>Ref number</Text>
              <Text style={styles.value}>{getRefNumber()}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Date</Text>
              <Text style={styles.value}>{getDate()}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Property</Text>
              <Text style={styles.value}>{getPropertyTitle()}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Payment method</Text>
              <Text style={[styles.value, styles.bold]}>{getPaymentMethod()}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Amount</Text>
              <Text style={styles.value}>{getAmount()}</Text>
            </View>
          </View>

          {/* Get PDF */}
          <TouchableOpacity style={styles.pdfButton}>
            <FileText
              size={18}
              color={Colors.text}
              style={{ marginRight: 6 }}
            />
            <Text style={styles.pdfText}>Get PDF receipt</Text>
          </TouchableOpacity>
        </View>

        {/* View Booking Button */}
        <TouchableOpacity
          style={styles.viewBookingButton}
          // Nếu Bookings nằm trong Tab navigator, điều hướng tới Tabs và mở tab 'Bookings'
          onPress={() => {
            const bookingId = booking?.id || booking?._id || booking?.booking_id || booking?.bookingId;
            // Navigate to the Tabs navigator and open Bookings tab, truyền bookingId nếu có
            navigation.navigate("Tabs", { screen: "Bookings", params: { bookingId } } as any);
          }}
        >
          <Text style={styles.viewBookingText}>View booking</Text>
        </TouchableOpacity>
      </ScrollView>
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
    padding: 20,
    gap: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.text,
    letterSpacing: 0.3,
  },
  card: {
    backgroundColor: Colors.white,
    marginHorizontal: 20,
    marginTop: 24,
    borderRadius: 16,
    padding: 28,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  successIcon: {
    width: 100,
    height: 100,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.primary,
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  details: {
    width: "100%",
    marginBottom: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontWeight: "500",
  },
  value: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  bold: {
    fontWeight: "700",
  },
  pdfButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 20,
    width: "100%",
    justifyContent: "center",
    backgroundColor: Colors.background,
  },
  pdfText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  viewBookingButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 150,
    marginHorizontal: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  viewBookingText: {
    color: Colors.white,
    fontWeight: "700",
    fontSize: 17,
    letterSpacing: 0.5,
  },
});
