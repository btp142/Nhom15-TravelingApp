import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
  TextInput,
  Platform,
  Alert,
  SafeAreaView,
} from "react-native";
import {
  ArrowLeft,
  Star,
  Edit3,
  Circle,
  X,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react-native";
import { Calendar } from "react-native-calendars";
import Colors from "../constants/Colors";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList, Property } from "../types";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../config/ipConfig";

type ConfirmRouteProp = RouteProp<RootStackParamList, "ConfirmAndPayScreen">;

export default function ConfirmAndPayScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<ConfirmRouteProp>();
  const { property } = route.params; // ✅ Nhận property từ PropertyDetailsScreen

  // --- STATE ---
  const [userId, setUserId] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>("full");
  const [modalVisible, setModalVisible] = useState(false);
  const [editType, setEditType] = useState<"dates" | "guests" | null>(null);

  const [checkIn, setCheckIn] = useState(new Date());
  const [checkOut, setCheckOut] = useState(
    new Date(Date.now() + 86400000) // +1 ngày
  );
  
  // State cho Calendar
  const [selectingDateType, setSelectingDateType] = useState<"checkIn" | "checkOut" | null>(null);
  const [markedDates, setMarkedDates] = useState<any>({});
  
  const [guests, setGuests] = useState("1 guest");
  const [tempGuests, setTempGuests] = useState("");

  // --- Lấy user ID từ AsyncStorage ---
  useEffect(() => {
    (async () => {
      const userInfoStr = await AsyncStorage.getItem("userInfo");
      if (userInfoStr) {
        const userInfo = JSON.parse(userInfoStr);
        setUserId(userInfo._id);
      }
    })();
  }, []);

  // --- Cập nhật markedDates khi checkIn/checkOut thay đổi ---
  useEffect(() => {
    const marked: any = {};
    const checkInStr = checkIn.toISOString().split("T")[0];
    const checkOutStr = checkOut.toISOString().split("T")[0];

    // Đánh dấu ngày check-in
    marked[checkInStr] = {
      selected: true,
      startingDay: true,
      color: Colors.primary,
      textColor: "white",
    };

    // Đánh dấu các ngày giữa
    const daysBetween = Math.ceil(
      (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)
    );
    for (let i = 1; i < daysBetween; i++) {
      const date = new Date(checkIn.getTime() + i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split("T")[0];
      marked[dateStr] = {
        selected: true,
        color: Colors.primary + "30",
        textColor: Colors.text,
      };
    }

    // Đánh dấu ngày check-out
    marked[checkOutStr] = {
      selected: true,
      endingDay: true,
      color: Colors.primary,
      textColor: "white",
    };

    setMarkedDates(marked);
  }, [checkIn, checkOut]);

  const openModal = (type: "dates" | "guests") => {
    setEditType(type);
    setModalVisible(true);
    if (type === "dates") {
      setSelectingDateType("checkIn");
    }
  };

  const handleDayPress = (day: any) => {
    const selectedDate = new Date(day.dateString);
    
    if (selectingDateType === "checkIn") {
      setCheckIn(selectedDate);
      // Tự động chuyển sang chọn check-out
      setSelectingDateType("checkOut");
      // Nếu check-out trước check-in mới, tự động điều chỉnh
      if (checkOut <= selectedDate) {
        setCheckOut(new Date(selectedDate.getTime() + 86400000));
      }
    } else if (selectingDateType === "checkOut") {
      if (selectedDate > checkIn) {
        setCheckOut(selectedDate);
      } else {
        Alert.alert("Invalid Date", "Check-out must be after check-in date");
      }
    }
  };

  const saveChange = () => {
    if (editType === "guests" && tempGuests) {
      const guestNum = Number(tempGuests);
      // Kiểm tra số guest không vượt quá giới hạn của property
      if (guestNum > property.guests) {
        Alert.alert(
          "Invalid Guest Count",
          `This property can accommodate maximum ${property.guests} guest${property.guests > 1 ? "s" : ""}`
        );
        return;
      }
      if (guestNum < 1) {
        Alert.alert("Invalid Guest Count", "At least 1 guest is required");
        return;
      }
      setGuests(`${tempGuests} guest${Number(tempGuests) > 1 ? "s" : ""}`);
    }
    if (editType === "dates") {
      // Đảm bảo check-out sau check-in
      if (checkOut <= checkIn) {
        setCheckOut(new Date(checkIn.getTime() + 86400000)); // +1 ngày
      }
    }
    setModalVisible(false);
    setSelectingDateType(null);
  };

  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      month: "short",
      day: "numeric",
    };
    return date.toLocaleDateString("en-US", options);
  };

  const formattedDates = `${formatDate(checkIn)} - ${formatDate(checkOut)}`;
  const totalPrice = property.pricePerNight + 10; // giả định thêm phí 10 USD

  // --- Gửi booking ---
  const handleBooking = async () => {
    if (!userId) {
      Alert.alert("Error", "Không tìm thấy thông tin người dùng!");
      return;
    }

    try {
      const bookingData = {
        user_id: userId,
        property_id: property.id,
        dates: {
          check_in: checkIn,
          check_out: checkOut,
        },
        guests: Number(guests.split(" ")[0]) || 1,
        price_details: {
          subtotal: property.pricePerNight,
          fees: [{ name: "Service fee", amount: 10 }],
        },
        total_amount: totalPrice,
        payment_status: "Payment success!",
        ref_number: Math.floor(Math.random() * 100000000000000).toString(),
        payment_method:
          selectedOption === "partial" ? "Partial payment" : "Full payment",
        payment_date: new Date(),
      };

      const res = await axios.post(`${API_BASE_URL}/bookings`, bookingData);

      if (res.status === 201) {
        console.log("✅ Booking created:", res.data);
        // Gửi dữ liệu booking (kèm property) sang màn PaymentSuccess để hiển thị động
        const bookingFromServer = res.data || {};
        const bookingToSend = {
          ...bookingData,
          ...bookingFromServer,
          property,
        };
  navigation.navigate("PaymentSuccessScreen", { booking: bookingToSend });
      } else {
        Alert.alert("Lỗi", "Không thể lưu booking. Hãy thử lại.");
      }
    } catch (err: any) {
      console.error("❌ Booking error:", err.response?.data || err.message);
      Alert.alert("Booking Failed", err.response?.data?.message || err.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <ArrowLeft size={22} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Confirm and pay</Text>
        </View>

        {/* Property Summary */}
        <View style={styles.propertyCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.price}>
              ${property.pricePerNight}
              <Text style={styles.night}>/night</Text>
            </Text>
            <Text style={styles.propertyTitle}>{property.title}</Text>
            <View style={styles.ratingRow}>
              <Star size={14} color={Colors.star} fill={Colors.star} />
              <Text style={styles.rating}>{property.rating.toFixed(1)}</Text>
              <Text style={styles.reviews}>({property.reviews})</Text>
            </View>
          </View>

          <Image
            source={{ uri: property.images[0] }}
            style={styles.imageRight}
          />
        </View>

        {/* Trip Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your trip</Text>

          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.label}>Dates</Text>
              <Text style={styles.value}>{formattedDates}</Text>
            </View>
            <TouchableOpacity onPress={() => openModal("dates")}>
              <Edit3 size={18} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.label}>Guests</Text>
              <Text style={styles.value}>{guests}</Text>
            </View>
            <TouchableOpacity onPress={() => openModal("guests")}>
              <Edit3 size={18} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Payment Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment options</Text>

          <TouchableOpacity
            style={styles.option}
            onPress={() => setSelectedOption("full")}
          >
            <View>
              <Text style={styles.optionTitle}>Pay in full</Text>
              <Text style={styles.optionSub}>
                Pay ${totalPrice} now to finalize your booking.
              </Text>
            </View>
            <Circle
              size={22}
              color={
                selectedOption === "full"
                  ? Colors.primary
                  : Colors.textSecondary
              }
              fill={selectedOption === "full" ? Colors.primary : "transparent"}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.option}
            onPress={() => setSelectedOption("partial")}
          >
            <View>
              <Text style={styles.optionTitle}>Pay a part now</Text>
              <Text style={styles.optionSub}>Pay half now, rest later.</Text>
            </View>
            <Circle
              size={22}
              color={
                selectedOption === "partial"
                  ? Colors.primary
                  : Colors.textSecondary
              }
              fill={
                selectedOption === "partial" ? Colors.primary : "transparent"
              }
            />
          </TouchableOpacity>
        </View>

        {/* Price Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price details</Text>
          <View style={styles.priceRow}>
            <Text style={styles.label}>
              ${property.pricePerNight} x 1 night
            </Text>
            <Text style={styles.value}>${property.pricePerNight}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.label}>Service fee</Text>
            <Text style={styles.value}>$10</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.priceRow}>
            <Text style={[styles.label, { fontWeight: "700" }]}>
              Total (USD)
            </Text>
            <Text style={[styles.value, { fontWeight: "700" }]}>
              ${totalPrice}
            </Text>
          </View>
        </View>

        {/* Book Now Button */}
        <View style={styles.bookButtonContainer}>
          <TouchableOpacity style={styles.bookButton} onPress={handleBooking}>
            <Text style={styles.bookText}>Book now</Text>
          </TouchableOpacity>
        </View>

        {/* Modal chỉnh sửa */}
        <Modal visible={modalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editType === "dates" ? "Edit Dates" : "Edit Guests"}
                </Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <X size={22} color={Colors.text} />
                </TouchableOpacity>
              </View>

              {editType === "dates" ? (
                <>
                  <View style={styles.dateSelectionButtons}>
                    <TouchableOpacity
                      style={[
                        styles.dateTypeButton,
                        selectingDateType === "checkIn" && styles.dateTypeButtonActive,
                      ]}
                      onPress={() => setSelectingDateType("checkIn")}
                    >
                      <CalendarIcon size={16} color={selectingDateType === "checkIn" ? "#fff" : Colors.textSecondary} />
                      <Text style={[
                        styles.dateTypeText,
                        selectingDateType === "checkIn" && styles.dateTypeTextActive,
                      ]}>
                        Check-in: {formatDate(checkIn)}
                      </Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[
                        styles.dateTypeButton,
                        selectingDateType === "checkOut" && styles.dateTypeButtonActive,
                      ]}
                      onPress={() => setSelectingDateType("checkOut")}
                    >
                      <CalendarIcon size={16} color={selectingDateType === "checkOut" ? "#fff" : Colors.textSecondary} />
                      <Text style={[
                        styles.dateTypeText,
                        selectingDateType === "checkOut" && styles.dateTypeTextActive,
                      ]}>
                        Check-out: {formatDate(checkOut)}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <Calendar
                    current={selectingDateType === "checkIn" ? checkIn.toISOString().split("T")[0] : checkOut.toISOString().split("T")[0]}
                    minDate={new Date().toISOString().split("T")[0]}
                    markedDates={markedDates}
                    onDayPress={handleDayPress}
                    markingType="period"
                    theme={{
                      selectedDayBackgroundColor: Colors.primary,
                      selectedDayTextColor: "#ffffff",
                      todayTextColor: Colors.primary,
                      arrowColor: Colors.primary,
                      monthTextColor: Colors.text,
                      textDayFontWeight: "400",
                      textMonthFontWeight: "bold",
                      textDayHeaderFontWeight: "600",
                    }}
                  />
                </>
              ) : (
                <>
                  <Text style={styles.guestHint}>
                    Maximum: {property.guests} guest{property.guests > 1 ? "s" : ""}
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={tempGuests}
                    onChangeText={setTempGuests}
                    placeholder={`Enter number (1-${property.guests})`}
                    placeholderTextColor={Colors.textSecondary}
                    keyboardType="numeric"
                    maxLength={property.guests.toString().length}
                  />
                </>
              )}

              <TouchableOpacity style={styles.saveButton} onPress={saveChange}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: Colors.white 
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: { 
    marginRight: 16,
    padding: 4,
  },
  headerTitle: { 
    fontSize: 20, 
    fontWeight: "700", 
    color: Colors.text,
    letterSpacing: 0.3,
  },
  propertyCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: Colors.background,
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageRight: { 
    width: 100, 
    height: 100, 
    borderRadius: 10,
  },
  price: { 
    fontSize: 22, 
    fontWeight: "800", 
    color: Colors.primary,
  },
  night: { 
    fontSize: 15, 
    color: Colors.textSecondary,
    fontWeight: "400",
  },
  propertyTitle: { 
    fontSize: 16, 
    color: Colors.text, 
    marginTop: 6,
    fontWeight: "600",
  },
  ratingRow: { 
    flexDirection: "row", 
    alignItems: "center", 
    gap: 5,
    marginTop: 4,
  },
  rating: { 
    fontWeight: "700", 
    color: Colors.text,
    fontSize: 14,
  },
  reviews: { 
    color: Colors.textSecondary,
    fontSize: 13,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.white,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 16,
    letterSpacing: 0.2,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingVertical: 8,
  },
  label: { 
    color: Colors.textSecondary, 
    fontSize: 14,
    fontWeight: "500",
  },
  value: { 
    color: Colors.text, 
    fontSize: 16, 
    fontWeight: "600",
    marginTop: 4,
  },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
    padding: 16,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  optionTitle: { 
    fontSize: 16, 
    fontWeight: "700", 
    color: Colors.text,
  },
  optionSub: { 
    color: Colors.textSecondary, 
    fontSize: 14, 
    marginTop: 4,
    lineHeight: 20,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    alignItems: "center",
  },
  divider: { 
    height: 1, 
    backgroundColor: Colors.border, 
    marginVertical: 12,
  },
  bookButtonContainer: {
    marginTop: 24,
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  bookButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  bookText: { 
    color: Colors.white, 
    fontWeight: "700", 
    fontSize: 17,
    letterSpacing: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    backgroundColor: Colors.white,
    width: "90%",
    maxWidth: 420,
    borderRadius: 16,
    padding: 20,
    maxHeight: "80%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: { 
    fontSize: 19, 
    fontWeight: "700", 
    color: Colors.text,
  },
  guestHint: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 12,
    fontStyle: "italic",
  },
  input: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: Colors.text,
    marginBottom: 20,
    backgroundColor: Colors.white,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  saveText: { 
    color: Colors.white, 
    fontWeight: "700",
    fontSize: 16,
  },
  datePickerButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  dateText: { color: Colors.text, fontSize: 15 },
  dateSelectionButtons: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  dateTypeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  dateTypeButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dateTypeText: {
    fontSize: 13,
    color: Colors.textSecondary,
    flex: 1,
    fontWeight: "500",
  },
  dateTypeTextActive: {
    color: Colors.white,
    fontWeight: "700",
  },
});
