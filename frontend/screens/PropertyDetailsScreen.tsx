import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  Platform,
  StatusBar,
  SafeAreaView,
} from "react-native";
import { Star, Clock, MapPin, ArrowLeft, Heart } from "lucide-react-native";
import Colors from "../constants/Colors";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { RootStackParamList, Property, Review } from "../types";
import * as LucideIcons from "lucide-react-native";
import { API_BASE_URL } from "../config/ipConfig";

// Lấy chiều rộng màn hình để tính toán CSS
const { width } = Dimensions.get("window");

// ĐỊA CHỈ API CỦA BACKEND CỦA BẠN (CẦN THAY THẾ)
// const API_BASE_URL = "http://192.168.1.17:3002";

type PropertyDetailsScreenRouteProp = RouteProp<
  RootStackParamList,
  "PropertyDetailsScreen"
>;
type PropertyDetailsScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "PropertyDetailsScreen"
>;

// --- HÀM TÍNH TOÁN RATING TRUNG BÌNH MỚI ---
const calculateAverageRating = (
  reviews: Review[]
): { average: number; total: number } => {
  if (reviews.length === 0) return { average: 0, total: 0 };
  const totalScore = reviews.reduce((sum, r) => sum + r.rating, 0);
  const avg = totalScore / reviews.length;
  // Trả về số làm tròn 1 chữ số thập phân, không phải string
  return { average: Math.round(avg * 10) / 10, total: reviews.length };
};
// ---------------------------------------------

// --- HÀM ÁNH XẠ DỮ LIỆU TỪ MONGO ---
// Ánh xạ dữ liệu Property từ backend
const transformPropertyDetails = (mongoProperty: any): Property => {
  return {
    id: mongoProperty._id,
    title: mongoProperty.name,
    city: mongoProperty.location.city,
    country: mongoProperty.location.country,
    location: `${mongoProperty.location.city}, ${mongoProperty.location.country}`,
    category: mongoProperty.category_tags[0] || "Beach",
    // Giá trị ban đầu, sẽ được cập nhật sau khi fetch reviews
    rating: 0,
    reviews: 0,
    pricePerNight: mongoProperty.price_per_night,
    bedrooms: mongoProperty.room_details.bedrooms,
    beds: mongoProperty.room_details.beds,
    bathrooms: mongoProperty.room_details.bathrooms,
    guests: mongoProperty.guest_capacity,
    images: [mongoProperty.image_tag],
    facilities: mongoProperty.amenity_ids.map((a: any) => ({
      id: a._id,
      name: a.name,
      icon: a.icon,
    })),
    description: mongoProperty.description,
    isFavorite: Boolean(mongoProperty.isFavorite) || false,
  };
};

// Hàm Ánh xạ dữ liệu Reviews từ backend
const transformReviews = (mongoReviews: any[]): Review[] => {
  return mongoReviews.map((r) => ({
    id: r._id,
    // user_id đã được populate, truy cập vào profile_info
    userName: r.user_id?.profile_info?.full_name || "Traveller",
    userAvatar:
      r.user_id?.profile_info?.avatar_url ||
      "https://randomuser.me/api/portraits/lego/1.jpg",
    rating: r.rating,
    comment: r.comment,
    date: new Date(r.created_at || r.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  }));
};
// ------------------------------------

export default function PropertyDetailsScreen() {
  const navigation = useNavigation<PropertyDetailsScreenNavigationProp>();
  const route = useRoute<PropertyDetailsScreenRouteProp>();
  const { id } = route.params; // Lấy ID của Property từ params

  const [propertyData, setPropertyData] = useState<Property | null>(null);
  const [reviewsList, setReviewsList] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  // Load user ID
  useEffect(() => {
    (async () => {
      const json = await AsyncStorage.getItem("userInfo");
      if (json) {
        const user = JSON.parse(json);
        setUserId(user._id);
      }
    })();
  }, []);

  // Toggle favorite
  const toggleFavorite = async () => {
    if (!userId) return;

    try {
      if (isFavorite) {
        // Bỏ thích
        await axios.delete(`${API_BASE_URL}/favorites/${userId}/${id}`);
        setIsFavorite(false);
      } else {
        // Thích
        await axios.post(`${API_BASE_URL}/favorites`, {
          user_id: userId,
          property_id: id,
        });
        setIsFavorite(true);
      }
    } catch (err) {
      console.error("Toggle favorite error:", err);
    }
  };

  useEffect(() => {
    const fetchAllDetails = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // 1. Fetch Property Details: GET /properties/:id
        const propertyRes = await axios.get(`${API_BASE_URL}/properties/${id}`);
        const transformedProperty = transformPropertyDetails(propertyRes.data);

        // 2. Fetch Reviews: GET /properties/:id/reviews
        const reviewsRes = await axios.get(
          `${API_BASE_URL}/properties/${id}/reviews`
        );
        const transformedReviews = transformReviews(reviewsRes.data);

        // --- CẬP NHẬT: Tính toán Rating và Reviews từ danh sách Reviews ---
        const { average, total } = calculateAverageRating(transformedReviews);

        // 3. Check if favorite
        if (userId) {
          const favRes = await axios.get(`${API_BASE_URL}/favorites/${userId}`);
          const isFav = favRes.data.some((f: any) => f.property_id._id === id);
          setIsFavorite(isFav);
        }

        // 4. Cập nhật State
        setPropertyData({
          ...transformedProperty,
          rating: average, // Lấy rating trung bình đã tính
          reviews: total, // Lấy tổng số reviews
        });
        setReviewsList(transformedReviews);
      } catch (err: any) {
        console.error("Failed to fetch all details:", err);
        if (err.response && err.response.status === 404) {
          setError("Property not found.");
        } else {
          setError("Network error or invalid ID. Check API status.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (userId) {
      fetchAllDetails();
    }
  }, [id, userId]);

  // --- LOGIC LOADING VÀ ERROR ---
  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, styles.container]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading property details...</Text>
      </View>
    );
  }

  if (error || !propertyData) {
    return (
      <View style={[styles.loadingContainer, styles.container]}>
        <Text style={styles.errorText}>
          Error: {error || "Data not available."}
        </Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.retryButton}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }
  // --- END LOGIC LOADING VÀ ERROR ---

  // --- RENDER DỮ LIỆU ĐÃ FETCH ---
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />
      <ScrollView style={styles.scrollContainer}>
        {/* Image và Nút Back */}
        <View style={styles.imageWrapper}>
          {/* Image đầu tiên */}
          <Image
            source={{ uri: propertyData.images[0] }}
            style={styles.image}
          />
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft size={24} color="#fff" />
          </TouchableOpacity>

          {/* Nút Heart (Favorite) */}
          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={toggleFavorite}
          >
            <Heart
              size={24}
              color={isFavorite ? "#fff" : "#fff"}
              fill={isFavorite ? "#ff385c" : "transparent"}
              strokeWidth={2}
            />
          </TouchableOpacity>
        </View>

        {/* Nội dung chi tiết */}
        <View style={styles.content}>
          <Text style={styles.title}>{propertyData.title}</Text>

          {/* Location */}
          <View style={styles.locationRow}>
            <MapPin size={16} color={Colors.textSecondary} />
            <Text style={styles.location}>{propertyData.location}</Text>
            <Text style={styles.viewMap}>View map</Text>
          </View>

          {/* Rating - Đã lấy từ Reviews */}
          <View style={styles.ratingRow}>
            <Star size={16} color={Colors.star} fill={Colors.star} />
            <Text style={styles.rating}>
              {propertyData.rating.toFixed(1)}/5
            </Text>
            <Text style={styles.reviews}>{propertyData.reviews} reviews</Text>
          </View>

          {/* --- Facilities & Services --- */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Facilities & services</Text>
            <Text style={styles.subInfo}>
              {propertyData.guests} Guests · {propertyData.bedrooms} bedroom ·{" "}
              {propertyData.beds} bed · {propertyData.bathrooms} bath
            </Text>

            <View style={styles.facilityList}>
              {propertyData.facilities.slice(0, 4).map((f, index) => {
                const IconComp = (LucideIcons as any)[f.icon] || LucideIcons.CheckCircle;
                return (
                  <View
                    key={index}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      marginBottom: 12,
                    }}
                  >
                    <IconComp size={18} color={Colors.text} />
                    <Text style={styles.facility}>{f.name}</Text>
                  </View>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.showAllButton}
              onPress={() =>
                navigation.navigate("Facilities", { propertyId: id })
              } // Cần tạo route này
            >
              <Text style={styles.showAllText}>Show all</Text>
            </TouchableOpacity>
          </View>

          {/* --- Reviews --- */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Reviews</Text>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("Reviews", { propertyId: id })
                }
              >
                <Text style={styles.viewMore}>See all</Text>
              </TouchableOpacity>
            </View>

            {/* Rating tổng */}
            <View style={styles.ratingContainer}>
              <Text style={styles.bigRatingNumber}>
                {propertyData.rating.toFixed(1)}
                <Text style={{ fontSize: 18, color: Colors.text }}>/5</Text>
              </Text>
            </View>

            {/* Render danh sách review (tối đa 2 cái đầu) */}
            {reviewsList.slice(0, 2).map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                {/* Avatar + Tên + Sao + Ngày */}
                <View style={styles.reviewHeader}>
                  <Image
                    source={{ uri: review.userAvatar }}
                    style={styles.avatar}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.reviewer}>{review.userName}</Text>
                    <Text style={styles.reviewTime}>{review.date}</Text>
                  </View>

                  {/* Số sao */}
                  <View style={styles.starRow}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        color={i < review.rating ? Colors.star : Colors.border}
                        fill={i < review.rating ? Colors.star : "none"}
                      />
                    ))}
                  </View>
                </View>

                {/* Nội dung comment */}
                <Text style={styles.reviewText} numberOfLines={3}>
                  {review.comment}
                </Text>
              </View>
            ))}
          </View>

          {/* --- Policies --- */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Policies</Text>

            <Text style={styles.policySubtitle}>House rules</Text>
            <View style={styles.policyCard}>
              <View style={styles.policyRow}>
                <Clock size={16} color={Colors.textSecondary} />
                <Text style={styles.policyText}>
                  Earliest check-in time: 14:00
                </Text>
              </View>
              <View style={styles.policyRow}>
                <Clock size={16} color={Colors.textSecondary} />
                <Text style={styles.policyText}>
                  Latest check-out time: 12:00
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.showAllButton}
              // onPress={() => navigation.navigate("Reviews")}
            >
              <Text style={styles.showAllText}>View more</Text>
            </TouchableOpacity>
          </View>

          {/* --- Description --- */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Image
              source={{ uri: propertyData.images[0] }} // Dùng lại ảnh chính
              style={styles.descImage}
            />
            <Text style={styles.descriptionText}>
              {propertyData.description}
            </Text>

            <TouchableOpacity
              style={styles.showAllButton}
              onPress={() =>
                navigation.navigate("Description", { propertyId: id })
              }
            >
              <Text style={styles.showAllText}>View more</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Padding dưới cùng cho ScrollView */}
        <View style={styles.scrollPadding} />
      </ScrollView>

      {/* FOOTER CỐ ĐỊNH */}
      <View style={styles.footerFixed}>
        <View style={styles.footerContent}>
          <Text style={styles.price}>
            From{" "}
            <Text style={{ fontWeight: "700" }}>
              ${propertyData.pricePerNight}
            </Text>
            /night
          </Text>
          <TouchableOpacity
            style={styles.bookButton}
            onPress={() =>
              navigation.navigate("ConfirmAndPayScreen", {
                property: propertyData, // truyền toàn bộ dữ liệu property
              })
            }
          >
            <Text style={styles.bookText}>Book now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  scrollContainer: { flex: 1 },

  // Styles cho Loading/Error
  loadingContainer: {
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
    color: Colors.error, 
    fontSize: 16, 
    marginBottom: 16,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  retryButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 20,
  },
  retryButtonText: { 
    color: Colors.white, 
    fontWeight: "700",
    fontSize: 16,
  }, 

  // 1. IMAGE & BACK BUTTON WRAPPER
  imageWrapper: {
    position: "relative",
    width: "100%",
    height: 280,
  },
  image: { 
    width: "100%", 
    height: "100%",
  },
  backButton: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 16,
    left: 16,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 24,
    padding: 10,
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  favoriteButton: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 16,
    right: 16,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 24,
    padding: 10,
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  }, 

  // 2. NỘI DUNG CHÍNH
  content: { 
    paddingHorizontal: 20, 
    paddingTop: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  locationRow: { 
    flexDirection: "row", 
    alignItems: "center", 
    gap: 6,
    marginBottom: 8,
  },
  location: { 
    color: Colors.textSecondary, 
    fontSize: 15,
    fontWeight: "500",
  },
  viewMap: { 
    color: Colors.primary, 
    fontSize: 14, 
    marginLeft: 8,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  rating: { 
    fontSize: 16, 
    fontWeight: "700",
    color: Colors.text,
  },
  reviews: { 
    color: Colors.textSecondary, 
    fontSize: 14,
  },
  section: {
    marginTop: 28,
    borderTopWidth: 1,
    borderColor: Colors.border,
    paddingTop: 20,
  },
  sectionTitle: { 
    fontSize: 20, 
    fontWeight: "800", 
    marginBottom: 16,
    color: Colors.text,
    letterSpacing: 0.2,
  },
  subInfo: { 
    color: Colors.textSecondary, 
    marginBottom: 20,
    fontSize: 15,
    fontWeight: "500",
  },
  facilityList: { 
    gap: 4, 
    marginBottom: 16,
  },
  facility: { 
    fontSize: 15, 
    color: Colors.text,
    fontWeight: "500",
  },
  showAllButton: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 10,
    marginTop: 8,
    backgroundColor: Colors.white,
  },
  showAllText: { 
    color: Colors.primary, 
    fontWeight: "700",
    fontSize: 15,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  viewMore: { 
    color: Colors.primary,
    fontWeight: "600",
    fontSize: 15,
  },
  bigRating: {
    fontSize: 22,
    fontWeight: "600",
    marginVertical: 8,
    color: "#999191ff",
  },
  
  // --- REVIEWS ---
  ratingContainer: {
    alignItems: "flex-start",
    marginBottom: 12,
  },
  bigRatingNumber: {
    fontSize: 32,
    fontWeight: "800",
    color: Colors.primary,
    marginTop: 4,
  },
  reviewCard: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  reviewer: {
    fontWeight: "700",
    fontSize: 16,
    color: Colors.text,
  },
  reviewTime: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  reviewText: {
    color: Colors.text,
    marginTop: 4,
    lineHeight: 20,
    fontSize: 14,
  },
  starRow: {
    flexDirection: "row",
    gap: 3,
    marginLeft: "auto",
  },

  policySubtitle: {
    fontSize: 17,
    fontWeight: "700",
    marginTop: 12,
    marginBottom: 8,
    color: Colors.text,
  },
  policyCard: { 
    backgroundColor: Colors.background, 
    padding: 16, 
    borderRadius: 10,
  },
  policyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  policyText: { 
    fontSize: 15, 
    color: Colors.text,
    fontWeight: "500",
  },
  policyDescription: { 
    color: Colors.textSecondary, 
    marginTop: 4,
  },
  descImage: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    marginVertical: 12,
  },
  descriptionText: { 
    color: Colors.text, 
    lineHeight: 22,
    fontSize: 15,
  }, 
  
  // FOOTER CỐ ĐỊNH
  scrollPadding: { height: 120 },
  footerFixed: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 20 : 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 10,
  },
  footerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  price: { 
    fontSize: 17, 
    color: Colors.text,
    fontWeight: "600",
  },
  bookButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  bookText: { 
    color: Colors.white, 
    fontWeight: "700",
    fontSize: 16,
  },
});
