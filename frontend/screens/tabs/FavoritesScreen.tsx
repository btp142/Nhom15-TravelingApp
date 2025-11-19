import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation, NavigationProp, useFocusEffect } from "@react-navigation/native";
import { ArrowLeft } from "lucide-react-native";
import Colors from "../../constants/Colors";
import PropertyCard from "../../components/PropertyCard";
import { Property, RootStackParamList } from "../../types";
import {API_BASE_URL} from "../../config/ipConfig"


// // ✅ Cấu hình API
// const API_BASE_URL = "http://192.168.1.17:3002";

// ✅ Kiểu navigation chính xác
type FavoritesScreenNavigationProp = NavigationProp<RootStackParamList>;

export default function FavoritesScreen() {
  const navigation = useNavigation<FavoritesScreenNavigationProp>();
  const [favorites, setFavorites] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  // 🔹 Load danh sách yêu thích
  const loadFavorites = async () => {
    try {
      setLoading(true);
      const json = await AsyncStorage.getItem("userInfo");
      if (!json) return;
      const user = JSON.parse(json);
      setUserId(user._id);

      const res = await axios.get(`${API_BASE_URL}/favorites/${user._id}`);
      const props: Property[] = res.data.map((f: any) => ({
        id: f.property_id._id,
        title: f.property_id.name,
        city: f.property_id.location.city,
        country: f.property_id.location.country,
        location: `${f.property_id.location.city}, ${f.property_id.location.country}`,
        pricePerNight: f.property_id.price_per_night,
        rating: f.property_id.rating || 4.5,
        reviews: f.property_id.reviews?.length || 0,
        images: [f.property_id.image_tag],
        bedrooms: f.property_id.room_details.bedrooms,
        beds: f.property_id.room_details.beds,
        bathrooms: f.property_id.room_details.bathrooms,
        guests: f.property_id.room_details.guest_capacity,
        facilities: [],
        description: f.property_id.description || "",
        category: f.property_id.category_tags?.[0] || "Other",
        isFavorite: Boolean(true),
      }));

      setFavorites(props);
    } catch (err) {
      console.error("Error fetching favorites:", err);
      Alert.alert("Lỗi", "Không thể tải danh sách yêu thích.");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Reload mỗi khi tab được focus
  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  const onRefresh = async () => {
    await loadFavorites();
  };

  // 🔹 Bỏ yêu thích
  const handleUnfavorite = async (propertyId: string) => {
    if (!userId) return;
    try {
      await axios.delete(`${API_BASE_URL}/favorites/${userId}/${propertyId}`);
      setFavorites((prev) => prev.filter((item) => item.id !== propertyId));
    } catch (err) {
      console.error("Unfavorite error:", err);
      Alert.alert("Lỗi", "Không thể xóa khỏi danh sách yêu thích.");
    }
  };

  // 🔹 Loading state
  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Đang tải danh sách...</Text>
      </SafeAreaView>
    );
  }

  // 🔹 Giao diện chính
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Favorites</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Danh sách */}
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onPress={() =>
              navigation.navigate("PropertyDetailsScreen", { id: item.id })
            }
            onFavoritePress={() => handleUnfavorite(item.id)}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Bạn chưa thích nơi nào cả.</Text>
        }
        contentContainerStyle={styles.listContent}
        refreshing={loading}
        onRefresh={onRefresh}
      />
    </SafeAreaView>
  );
}

// ✅ StyleSheet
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  loadingText: { 
    marginTop: 12, 
    fontSize: 16, 
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 60,
    fontSize: 18,
    color: Colors.textSecondary,
    fontWeight: "600",
    paddingHorizontal: 32,
  },
});
