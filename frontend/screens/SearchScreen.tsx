import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TextInput,
  Modal,
  ImageBackground,
  Image
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { X, Search as SearchIcon, MapPin } from "lucide-react-native";
import { Calendar } from "react-native-calendars";
import { format, addDays } from "date-fns";
import Colors from "../constants/Colors";
import { destinations } from "../data/mockData";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";

type SearchScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "Search"
>;

export default function SearchScreen() {
  const navigation = useNavigation<SearchScreenNavigationProp>();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("Anywhere");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showGuestPicker, setShowGuestPicker] = useState(false);
  const [adults, setAdults] = useState(0);
  const [children, setChildren] = useState(0);
  const [dateRange, setDateRange] = useState("");
  const [startDate, setStartDate] = useState<string | null>(null);
  const [daysCount, setDaysCount] = useState<number>(1);

const handleSearch = () => {
  navigation.navigate("SearchResults", {
    location: selectedLocation,  // “Asia”, “Europe”, “Anywhere”
    query: searchQuery,          // người dùng nhập vào ô search
    dates: dateRange,
    adults: adults.toString(),
    children: children.toString(),
  });
};

  const handleClearAll = () => {
    setSearchQuery("");
    setSelectedLocation("Anywhere");
    setDateRange("");
    setAdults(0);
    setChildren(0);
    setStartDate(null);
    setDaysCount(1);
  };

  const handleDayPress = (day: any) => {
    setStartDate(day.dateString);
  };

  const handleConfirmDates = () => {
    if (startDate) {
      const start = new Date(startDate);
      const end = addDays(start, daysCount - 1);

      const sameMonth = start.getMonth() === end.getMonth();
      const formattedStart = format(start, "d");
      const formattedEnd = sameMonth
        ? format(end, "d MMM")
        : format(end, "d MMM");

      const displayRange = sameMonth
        ? `${formattedStart} – ${formattedEnd}`
        : `${format(start, "d MMM")} – ${format(end, "d MMM")}`;

      setDateRange(displayRange);
    }
    setShowDatePicker(false);
  };

  const markedDates = startDate
    ? {
        [startDate]: {
          selected: true,
          selectedColor: Colors.primary,
        },
      }
    : {};

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => navigation.goBack()}
        >
          <X size={24} color={Colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Where to?</Text>

        {/* Ô tìm kiếm */}
        <View style={styles.searchContainer}>
          <SearchIcon size={20} color={Colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search"
            placeholderTextColor={Colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Danh sách địa điểm */}
        <View style={styles.destinationsGrid}>
          {destinations.map((destination) => (
            <TouchableOpacity
              key={destination.id}
              style={styles.destinationCard}
              onPress={() => setSelectedLocation(destination.name)}
            >
              <View
                style={[
                  styles.destinationImage,
                  selectedLocation === destination.name &&
                    styles.destinationImageSelected,
                ]}
              >
                <Image
                  source={{ uri: destination.image }}
                  style={styles.destinationImage}
                />

              </View>
              <Text
                style={[
                  styles.destinationName,
                  selectedLocation === destination.name &&
                    styles.destinationNameSelected,
                ]}
              >
                {destination.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Ngày và khách */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>When</Text>
          <TouchableOpacity
            style={styles.sectionButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.sectionButtonText}>
              {dateRange || "Add time"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Guests</Text>
          <TouchableOpacity
            style={styles.sectionButton}
            onPress={() => setShowGuestPicker(true)}
          >
            <Text style={styles.sectionButtonText}>
              {adults + children > 0
                ? `${adults + children} guest${
                    adults + children > 1 ? "s" : ""
                  }`
                : "Add guests"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.clearButton} onPress={handleClearAll}>
          <Text style={styles.clearButtonText}>Clear all</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <SearchIcon size={20} color={Colors.white} />
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>

      {/* Modal chọn ngày */}
      <Modal visible={showDatePicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>When staying</Text>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <X size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <Calendar
              markedDates={markedDates}
              onDayPress={handleDayPress}
              theme={{
                todayTextColor: Colors.primary,
                arrowColor: Colors.primary,
                textDayFontWeight: "500",
              }}
            />

            <View style={styles.daySelector}>
              <TouchableOpacity
                style={styles.counterButton}
                onPress={() => setDaysCount(Math.max(1, daysCount - 1))}
              >
                <Text style={styles.counterButtonText}>-</Text>
              </TouchableOpacity>

              <Text style={styles.daysText}>{daysCount} days</Text>

              <TouchableOpacity
                style={styles.counterButton}
                onPress={() => setDaysCount(daysCount + 1)}
              >
                <Text style={styles.counterButtonText}>+</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.dateFooter}>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <Text style={styles.skipText}>Skip</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.nextButton}
                onPress={handleConfirmDates}
              >
                <Text style={styles.nextButtonText}>Next</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Guest Picker Modal */}
      <Modal visible={showGuestPicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>How many guests?</Text>
              <TouchableOpacity onPress={() => setShowGuestPicker(false)}>
                <X size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.guestRow}>
              <Text style={styles.guestLabel}>Adults</Text>
              <View style={styles.counterContainer}>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={() => setAdults(Math.max(0, adults - 1))}
                  disabled={adults === 0}
                >
                  <Text
                    style={[
                      styles.counterButtonText,
                      adults === 0 && styles.counterButtonTextDisabled,
                    ]}
                  >
                    -
                  </Text>
                </TouchableOpacity>
                <Text style={styles.counterValue}>{adults}</Text>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={() => setAdults(adults + 1)}
                >
                  <Text style={styles.counterButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.guestRow}>
              <Text style={styles.guestLabel}>Children</Text>
              <View style={styles.counterContainer}>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={() => setChildren(Math.max(0, children - 1))}
                  disabled={children === 0}
                >
                  <Text
                    style={[
                      styles.counterButtonText,
                      children === 0 && styles.counterButtonTextDisabled,
                    ]}
                  >
                    -
                  </Text>
                </TouchableOpacity>
                <Text style={styles.counterValue}>{children}</Text>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={() => setChildren(children + 1)}
                >
                  <Text style={styles.counterButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setShowGuestPicker(false)}
            >
              <Text style={styles.modalButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  closeButton: { padding: 8 },
  content: { flex: 1, paddingHorizontal: 16 },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 24,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
    marginBottom: 24,
  },
  searchInput: { flex: 1, fontSize: 16, color: Colors.text },
  destinationsGrid: { flexDirection: "row", gap: 16, marginBottom: 32 },
  destinationCard: { alignItems: "center", flex: 1 },
  destinationImage: {
    width: 100,
    height: 100,
    borderRadius: 12,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  destinationImageSelected: { borderColor: Colors.primary },
  destinationName: { fontSize: 14, color: Colors.text, fontWeight: "500" },
  destinationNameSelected: { color: Colors.primary, fontWeight: "700" },
  section: { marginBottom: 24 },
  sectionLabel: { fontSize: 16, color: Colors.textSecondary, marginBottom: 12 },
  sectionButton: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  sectionButtonText: { fontSize: 16, color: Colors.text, fontWeight: "500" },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  clearButton: {
    alignSelf: "flex-end",
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "#f5f5f5",
    borderRadius: 20,
  },
  clearButtonText: { fontSize: 16, color: Colors.text, fontWeight: "600" },
  searchButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: 32,
    gap: 8,
  },
  searchButtonText: { fontSize: 16, color: Colors.white, fontWeight: "700" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    minHeight: 450,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: { fontSize: 22, fontWeight: "700", color: Colors.text },
  daySelector: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
    marginVertical: 20,
  },
  daysText: { fontSize: 18, fontWeight: "600", color: Colors.text },
  counterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  counterButtonText: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
  },
  dateFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  skipText: { fontSize: 16, color: Colors.textSecondary },
  nextButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  nextButtonText: { color: Colors.white, fontSize: 16, fontWeight: "700" },
  guestRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  guestLabel: { fontSize: 18, color: Colors.text },
  counterContainer: { flexDirection: "row", alignItems: "center", gap: 16 },
  counterValue: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text,
    minWidth: 30,
    textAlign: "center",
  },
  counterButtonTextDisabled: { color: Colors.textSecondary },
  modalButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 16,
  },
  modalButtonText: { fontSize: 16, color: Colors.white, fontWeight: "700" },
});
