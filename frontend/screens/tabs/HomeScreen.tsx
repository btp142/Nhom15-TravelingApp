import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { Search } from "lucide-react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import PropertyCard from "../../components/PropertyCard";
import CategoryTabs from "../../components/CategoryTabs";
import Colors from "../../constants/Colors";
import { Property, RootStackParamList } from "../../types";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {API_BASE_URL} from "../../config/ipConfig"

// const API_BASE_URL = "http://192.168.1.17:3002";

type HomeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "Home"
>;

const transformProperty = (mongoProperty: any): Property => ({
  id: mongoProperty._id,
  title: mongoProperty.name,
  city: mongoProperty.location.city,
  country: mongoProperty.location.country,
  location: `${mongoProperty.location.city}, ${mongoProperty.location.country}`,
  category: mongoProperty.category_tags[0] || "Beach",
  rating: mongoProperty.rating || 4.5,
  reviews: 0,
  pricePerNight: mongoProperty.price_per_night,
  bedrooms: mongoProperty.room_details.bedrooms,
  beds: mongoProperty.room_details.beds,
  bathrooms: mongoProperty.room_details.bathrooms,
  guests: mongoProperty.guest_capacity,
  images: [mongoProperty.image_tag],
  facilities: [],
  description: mongoProperty.description,
  isFavorite: Boolean(mongoProperty.isFavorite) || false,
});

export default function HomeScreen() {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const [selectedCategory, setSelectedCategory] = useState("Beach");
  const [propertiesList, setPropertiesList] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  // 🔹 Lấy userId từ AsyncStorage
  const loadUserInfo = async () => {
    const json = await AsyncStorage.getItem("userInfo");
    if (json) {
      const user = JSON.parse(json);
      setUserId(user._id);
    }
  };

  // 🔹 Fetch properties + favorites
  const fetchData = async () => {
    if (!userId) return;
    setIsLoading(true);
    setError(null);
    try {
      const [propRes, favRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/properties`),
        axios.get(`${API_BASE_URL}/favorites/${userId}`),
      ]);

      const favoriteIds = favRes.data.map((f: any) => String(f.property_id._id));
      const transformed = propRes.data.map(transformProperty).map((p: any) => ({
        ...p,
        isFavorite: favoriteIds.includes(String(p.id)),
      }));

      setPropertiesList(transformed);
    } catch (err) {
      console.error("Error fetching:", err);
      setError("Không thể tải dữ liệu. Kiểm tra lại kết nối server.");
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    try {
      const json = await AsyncStorage.getItem("userInfo");
      if (!json) return;
      const user = JSON.parse(json);
      const [propRes, favRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/properties`),
        axios.get(`${API_BASE_URL}/favorites/${user._id}`),
      ]);

      const favoriteIds = favRes.data.map((f: any) => String(f.property_id._id));
      const transformed = propRes.data.map(transformProperty).map((p: any) => ({
        ...p,
        isFavorite: favoriteIds.includes(String(p.id)),
      }));

      setPropertiesList(transformed);
    } catch (err) {
      console.error("Refresh error:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  // 🔸 Khi màn hình focus, load userId
  useFocusEffect(
    useCallback(() => {
      loadUserInfo();
    }, [])
  );

  // 🔸 Khi có userId thì fetch dữ liệu
  useFocusEffect(
    useCallback(() => {
      if (userId) fetchData();
    }, [userId])
  );

  // ❤️ Xử lý favorite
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

      setPropertiesList((prev) =>
        prev.map((p) =>
          p.id === propertyId ? { ...p, isFavorite: Boolean(!p.isFavorite) } : p
        )
      );
    } catch (err) {
      console.error("Favorite error:", err);
      Alert.alert("Lỗi", "Không thể cập nhật danh sách yêu thích.");
    }
  };

  const handlePropertyPress = (property: Property) => {
    navigation.navigate("PropertyDetailsScreen", { id: property.id });
  };

  const filteredProperties = propertiesList.filter(
    (property) => property.category === selectedCategory
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading properties...</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchData}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => navigation.navigate("Search")}
        >
          <Search size={20} color={Colors.textSecondary} />
          <Text style={styles.searchText}>Where do you want to stay?</Text>
        </TouchableOpacity>
      </View>

      <CategoryTabs
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <FlatList
        data={filteredProperties}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onPress={() => handlePropertyPress(item)}
            onFavoritePress={() =>
              handleFavoritePress(item.id, Boolean(item.isFavorite))
            }
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={isRefreshing}
        onRefresh={onRefresh}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: Colors.background,
  },
  header: { 
    padding: 20, 
    paddingBottom: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchText: { 
    fontSize: 16, 
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  listContent: { 
    padding: 16,
    paddingTop: 12,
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
  errorText: { 
    fontSize: 16, 
    color: Colors.error, 
    marginBottom: 20,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  retryButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryButtonText: { 
    color: Colors.white, 
    fontWeight: "700",
    fontSize: 16,
  },
});
