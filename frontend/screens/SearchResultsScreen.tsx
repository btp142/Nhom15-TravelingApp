import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Modal,
  Alert,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { ChevronLeft, SlidersHorizontal, X } from "lucide-react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import PropertyCard from "../components/PropertyCard";
import Colors from "../constants/Colors";
import { RootStackParamList, Property } from "../types";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { facilities } from "../data/mockData";
import MultiSlider from "@ptomasroos/react-native-multi-slider";
import {API_BASE_URL} from "../config/ipConfig"

// const API_BASE_URL = "http://192.168.1.17:3002";

type SearchResultsScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "SearchResults"
>;

const transformProperty = (mongoProperty: any): Property => ({
  id: mongoProperty._id,
  title: mongoProperty.name || "Unknown Property",
  city: mongoProperty.location?.city || "",
  country: mongoProperty.location?.country || "",
  location: `${mongoProperty.location?.city || ""}, ${
    mongoProperty.location?.country || ""
  }`,
  category: mongoProperty.category_tags?.[0] || "Other",
  rating: mongoProperty.rating || 4.5,
  reviews: mongoProperty.reviews || 0,
  pricePerNight: mongoProperty.price_per_night || 0,
  bedrooms: mongoProperty.room_details?.bedrooms || 0,
  beds: mongoProperty.room_details?.beds || 0,
  bathrooms: mongoProperty.room_details?.bathrooms || 0,
  guests: mongoProperty.guest_capacity || 0,
  images: Array.isArray(mongoProperty.image_tag)
    ? mongoProperty.image_tag
    : [mongoProperty.image_tag || "https://placehold.co/400x300?text=No+Image"],
  facilities: mongoProperty.facilities || [],
  description: mongoProperty.description || "",
  isFavorite: Boolean(mongoProperty.isFavorite) || false,
});

export default function SearchResultsScreen() {
  const navigation = useNavigation<SearchResultsScreenNavigationProp>();
  const route = useRoute();
  const params = route.params || {};

  const [showFilters, setShowFilters] = useState(false);
  const [results, setResults] = useState<Property[]>([]);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [priceMin, setPriceMin] = useState(10);
  const [priceMax, setPriceMax] = useState(250);
  const [selectedPlaceTypes, setSelectedPlaceTypes] = useState<string[]>([]);
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [bedrooms, setBedrooms] = useState(0);
  const [beds, setBeds] = useState(0);
  const [bathrooms, setBathrooms] = useState(0);

  const { query = "", location = "Anywhere", dates, adults, children } =
    params as any;

  const totalGuests = Number(adults || 0) + Number(children || 0);
  const searchSummary = `${location || "Anywhere"}, ${
    dates || "Anytime"
  }, ${
    totalGuests > 0
      ? `${totalGuests} guest${totalGuests > 1 ? "s" : ""}`
      : "Add guests"
  }`;

  // 🔹 Load userId
  useEffect(() => {
    (async () => {
      const json = await AsyncStorage.getItem("userInfo");
      if (json) {
        const user = JSON.parse(json);
        setUserId(user._id);
      }
    })();
  }, []);

  // ❤️ Handle favorite
  const handleFavoritePress = async (propertyId: string, isFav: boolean) => {
    if (!userId) return;
    try {
      if (isFav) {
        await axios.delete(`${API_BASE_URL}/favorites/${userId}/${propertyId}`);
      } else {
        await axios.post(`${API_BASE_URL}/favorites`, {
          user_id: userId,
          property_id: propertyId,
        });
      }

      setResults((prev) =>
        prev.map((p) =>
          p.id === propertyId ? { ...p, isFavorite: !p.isFavorite } : p
        )
      );
    } catch (err) {
      console.error("Favorite error:", err);
      Alert.alert("Lỗi", "Không thể cập nhật danh sách yêu thích.");
    }
  };

  // 🔹 Lấy kết quả ban đầu (theo địa điểm & khách)
  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        const totalGuests = Number(adults || 0) + Number(children || 0);
        const response = await axios.get(`${API_BASE_URL}/properties`, {
          params: {
            search: query || "",
            continent: location !== "Anywhere" ? location : "",
            guests: totalGuests > 0 ? totalGuests : "",
          },
        });
        const transformed = response.data.map(transformProperty);
        setResults(transformed);
      } catch (error) {
        console.error("❌ Error fetching properties:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [query, location, adults, children]);

  // 🔹 Hàm lọc nâng cao
  const fetchResultsWithFilters = async () => {
    try {
      setLoading(true);
      const totalGuests = Number(adults || 0) + Number(children || 0);
      const response = await axios.get(`${API_BASE_URL}/properties/filter`, {
        params: {
          search: query || "",
          continent: location !== "Anywhere" ? location : "",
          guests: totalGuests > 0 ? totalGuests : "",
          priceMin,
          priceMax,
          bedrooms,
          beds,
          bathrooms,
          placeTypes: selectedPlaceTypes.join(","),
          facilities: selectedFacilities.join(","),
        },
      });
      const transformed = response.data.map(transformProperty);
      setResults(transformed);
    } catch (error) {
      console.error("❌ Error filtering properties:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setPriceMin(10);
    setPriceMax(250);
    setSelectedPlaceTypes([]);
    setSelectedFacilities([]);
    setBedrooms(0);
    setBeds(0);
    setBathrooms(0);
  };

  const togglePlaceType = (type: string) => {
    setSelectedPlaceTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const toggleFacility = (facility: string) => {
    setSelectedFacilities((prev) =>
      prev.includes(facility)
        ? prev.filter((f) => f !== facility)
        : [...prev, facility]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* 🔹 Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <ChevronLeft size={24} color={Colors.text} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.searchSummary}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.searchSummaryText} numberOfLines={1}>
            {searchSummary}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(true)}
        >
          <SlidersHorizontal size={20} color={Colors.text} />
        </TouchableOpacity>
      </View>

      {/* 🔹 Danh sách kết quả */}
      {loading ? (
        <ActivityIndicator
          size="large"
          color={Colors.primary}
          style={{ marginTop: 40 }}
        />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PropertyCard
              property={item}
              onPress={() =>
                navigation.navigate("PropertyDetailsScreen", { id: item.id })
              }
              onFavoritePress={() => handleFavoritePress(item.id, Boolean(item.isFavorite))}
            />
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No results found.</Text>
          }
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* 🔹 Modal Filter */}
      <Modal visible={showFilters} animationType="slide">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filters</Text>
            <TouchableOpacity onPress={() => setShowFilters(false)}>
              <X size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {/* --- Bộ lọc giá --- */}
            <View style={styles.filterSection}>
              <Text style={styles.filterTitle}>Price range</Text>
              <View style={{ paddingHorizontal: 8, marginTop: 8 }}>
                <MultiSlider
                  values={[priceMin, priceMax]}
                  min={0}
                  max={250}
                  step={5}
                  onValuesChange={(vals) => {
                    setPriceMin(vals[0]);
                    setPriceMax(vals[1]);
                  }}
                  sliderLength={320}
                  allowOverlap={false}
                  snapped
                  markerStyle={{
                    height: 24,
                    width: 24,
                    borderRadius: 12,
                    backgroundColor: Colors.primary,
                  }}
                  selectedStyle={{
                    height: 4,
                    backgroundColor: Colors.primary,
                  }}
                  unselectedStyle={{
                    height: 4,
                    backgroundColor: Colors.border,
                  }}
                />
              </View>
              <View style={styles.priceInputs}>
                <View style={styles.priceInput}>
                  <Text style={styles.priceInputLabel}>Min</Text>
                  <Text style={styles.priceInputValue}>US${priceMin}</Text>
                </View>
                <View style={styles.priceDivider} />
                <View style={styles.priceInput}>
                  <Text style={styles.priceInputLabel}>Max</Text>
                  <Text style={styles.priceInputValue}>US${priceMax}</Text>
                </View>
              </View>
            </View>

            {/* --- Bộ lọc loại phòng --- */}
           {/* --- Bộ lọc loại phòng --- */}
<View style={styles.filterSection}>
  <Text style={styles.filterTitle}>Type of place</Text>

  {[
    {
      type: "Entire place",
      subtitle: "Entire apartments, condos, houses",
    },
    {
      type: "Private room",
      subtitle: "Typically come with a private bathroom",
    },
    {
      type: "Dormitories",
      subtitle: "Large rooms with multiple beds",
    },
  ].map(({ type, subtitle }) => (
    <TouchableOpacity
      key={type}
      style={styles.filterOption}
      onPress={() => togglePlaceType(type)}
    >
      <View>
        <Text style={styles.filterOptionTitle}>{type}</Text>
        <Text style={styles.filterOptionSubtitle}>{subtitle}</Text>
      </View>

      <View
        style={[
          styles.checkbox,
          selectedPlaceTypes.includes(type) && styles.checkboxChecked,
        ]}
      >
        {selectedPlaceTypes.includes(type) && <View style={styles.checkmark} />}
      </View>
    </TouchableOpacity>
  ))}
</View>

            {/* --- Rooms & Beds --- */}
            <View style={styles.filterSection}>
              <Text style={styles.filterTitle}>Rooms and beds</Text>
              {(
                  [
                    ["Bedrooms", bedrooms, setBedrooms],
                    ["Beds", beds, setBeds],
                    ["Bathrooms", bathrooms, setBathrooms],
                  ] as [string, number, React.Dispatch<React.SetStateAction<number>>][]
                ).map(([label, value, setter]) => (
                <View key={label} style={styles.counterRow}>
                  <Text style={styles.counterLabel}>{label}</Text>
                  <View style={styles.counterContainer}>
                    <TouchableOpacity
                      style={styles.counterButton}
                      onPress={() => setter(Math.max(0, (value as number) - 1))}
                    >
                      <Text style={styles.counterButtonText}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.counterValue}>{value}</Text>
                    <TouchableOpacity
                      style={styles.counterButton}
                      onPress={() => setter((value as number) + 1)}
                    >
                      <Text style={styles.counterButtonText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>

            {/* --- Cơ sở vật chất --- */}
            <View style={styles.filterSection}>
              <Text style={styles.filterTitle}>Facilities</Text>
              {facilities.map((facility) => (
                <TouchableOpacity
                  key={facility}
                  style={styles.facilityOption}
                  onPress={() => toggleFacility(facility)}
                >
                  <Text style={styles.facilityText}>{facility}</Text>
                  <View
                    style={[
                      styles.checkbox,
                      selectedFacilities.includes(facility) &&
                        styles.checkboxChecked,
                    ]}
                  >
                    {selectedFacilities.includes(facility) && (
                      <View style={styles.checkmark} />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* --- Nút chân modal --- */}
          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.clearFilterButton}
              onPress={handleClearFilters}
            >
              <Text style={styles.clearFilterButtonText}>Clear all</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.viewResultsButton}
              onPress={() => {
                setShowFilters(false);
                fetchResultsWithFilters();
              }}
            >
              <Text style={styles.viewResultsButtonText}>View Results</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

// 🎨 CSS
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    gap: 12,
  },
  clearFilterButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },  
  backButton: { padding: 4 },
  searchSummary: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  searchSummaryText: { fontSize: 14, color: Colors.text },
  filterButton: { padding: 4 },
  listContent: { padding: 16 },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    color: Colors.textSecondary,
    fontSize: 16,
  },
  modalContainer: { flex: 1, backgroundColor: Colors.white },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: { fontSize: 20, fontWeight: "700", color: Colors.text },
  modalContent: { flex: 1 },
  filterSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  filterTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 8,
  },
  priceInputs: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  priceInput: {
    flex: 1,
    alignItems: "center",
    borderWidth:1,
    borderRadius:5,
    padding:1
  },
  priceInputLabel: { fontSize: 12, color: Colors.textSecondary },
  priceInputValue: { fontSize: 18, fontWeight: "600", color: Colors.text },
  priceDivider: { width: 20, height: 2, backgroundColor: Colors.border },
  filterOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  filterOptionTitle: { fontSize: 16, color: Colors.text },
  facilityOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
  },
  facilityText: { fontSize: 16, color: Colors.text },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkmark: {
    width: 12,
    height: 12,
    backgroundColor: Colors.white,
  },
  counterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 8,
  },
  counterLabel: { fontSize: 16 },
  counterContainer: { flexDirection: "row", alignItems: "center", gap: 12 },
  counterButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  counterButtonText: { fontSize: 18, fontWeight: "600", color: Colors.text },
  counterValue: { fontSize: 16, fontWeight: "600", minWidth: 30, textAlign: "center" },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  clearFilterButtonText: { fontSize: 16, color: Colors.text },
  viewResultsButton: {
    backgroundColor: Colors.primary,
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: 32,
  },
  viewResultsButtonText: {
    fontSize: 16,
    color: Colors.white,
    fontWeight: "700",
  },  
  filterOptionSubtitle: {
  fontSize: 14,
  color: "#8e8e8e", // màu xám nhạt
  opacity: 0.8,     // làm chữ mờ
  marginTop: 2,
  lineHeight: 18,   // chữ dễ đọc hơn
},

});
