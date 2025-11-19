import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  RefreshControl,
} from "react-native";
import { ChevronLeft, Star } from "lucide-react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import axios from "axios";
import Colors from "../constants/Colors";
import { RootStackParamList, Review } from "../types";
import {API_BASE_URL} from "../config/ipConfig"

// const API_BASE_URL = "http://192.168.1.17:3002";

type ReviewsScreenRouteProp = RouteProp<RootStackParamList, "Reviews">;

// --- ÁNH XẠ DỮ LIỆU ---
const transformReviews = (mongoReviews: any[]): Review[] => {
  return mongoReviews.map((r) => ({
    id: r._id,
    userName: r.user_id?.profile_info?.full_name || "Traveller",
    userAvatar: r.user_id?.profile_info?.avatar_url || "https://default.jpg",
    rating: r.rating,
    comment: r.comment,
    date: r.createdAt
      ? new Date(r.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "A day ago",
  }));
};

const calculateAverageRating = (
  reviews: Review[]
): { average: string; total: number } => {
  if (reviews.length === 0) return { average: "0.0", total: 0 };
  const totalScore = reviews.reduce((sum, r) => sum + r.rating, 0);
  const avg = totalScore / reviews.length;
  return { average: avg.toFixed(1), total: reviews.length };
};

const getRatingBarWidth = (star: number, reviews: Review[]) => {
  const count = reviews.filter((r) => r.rating === star).length;
  if (reviews.length === 0) return 0;
  return (count / reviews.length) * 100;
};

export default function ReviewsScreen() {
  const navigation = useNavigation();
  const route = useRoute<ReviewsScreenRouteProp>();
  const { propertyId } = route.params;

  const [reviewsList, setReviewsList] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { average: averageRating, total: reviewCount } =
    calculateAverageRating(reviewsList);

  const fetchReviews = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await axios.get(
        `${API_BASE_URL}/properties/${propertyId}/reviews`
      );
      setReviewsList(transformReviews(res.data));
    } catch (err) {
      console.error("Failed to fetch reviews:", err);
      setError("Could not load reviews. Check backend status.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [propertyId]);

  const onRefresh = async () => {
    setIsRefreshing(true);
    await fetchReviews();
    setIsRefreshing(false);
  };

  // LOADING
  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading reviews...</Text>
      </SafeAreaView>
    );
  }

  // ERROR
  if (error) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchReviews}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Reviews</Text>
        </View>

        {/* Rating Summary */}
        <Text style={styles.reviewCount}>{reviewCount} reviews</Text>
        <View style={styles.ratingBox}>
          {/* Left Column */}
          <View style={styles.ratingSummary}>
            <Text style={styles.ratingScore}>{averageRating}/5</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  size={20}
                  color={
                    i <= Math.round(parseFloat(averageRating))
                      ? Colors.star
                      : Colors.border
                  }
                  fill={
                    i <= Math.round(parseFloat(averageRating))
                      ? Colors.star
                      : "none"
                  }
                />
              ))}
            </View>
          </View>

          {/* Right Column */}
          <View style={styles.ratingBars}>
            {[5, 4, 3, 2, 1].map((star) => (
              <View key={star} style={styles.barRow}>
                <Text style={styles.ratingLabel}>{star}</Text>
                <View style={styles.barBackground}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${getRatingBarWidth(star, reviewsList)}%` },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Reviews List */}
        {reviewsList.map((item) => (
          <View key={item.id} style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
              <Image source={{ uri: item.userAvatar }} style={styles.avatar} />
              <View style={styles.nameDateContainer}>
                <Text style={styles.name}>{item.userName}</Text>
                <Text style={styles.date}>{item.date}</Text>
              </View>
              <View style={styles.starRow}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    size={16}
                    color={i <= item.rating ? Colors.star : Colors.border}
                    fill={i <= item.rating ? Colors.star : "none"}
                  />
                ))}
              </View>
            </View>
            <Text style={styles.reviewText}>{item.comment}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: Colors.white,
  },
  container: { 
    flex: 1, 
    backgroundColor: Colors.white, 
    paddingHorizontal: 20,
  },

  // LOADING / ERROR
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.white,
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

  // HEADER
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    marginBottom: 8,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 20,
    fontWeight: "800",
    color: Colors.text,
    marginRight: 24,
    letterSpacing: 0.3,
  },

  // RATING SUMMARY
  reviewCount: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text,
    marginTop: 12,
    marginBottom: 8,
  },
  ratingBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ratingSummary: {
    alignItems: "flex-start",
    width: "40%",
  },
  ratingScore: {
    fontSize: 36,
    fontWeight: "800",
    color: Colors.primary,
    marginBottom: 8,
  },
  starsRow: { 
    flexDirection: "row", 
    marginTop: 8, 
    gap: 3,
  },

  ratingBars: { 
    flex: 1, 
    marginLeft: 20, 
    justifyContent: "center",
  },
  barRow: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginVertical: 4,
  },
  ratingLabel: {
    width: 14,
    textAlign: "left",
    color: Colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  barBackground: {
    height: 8,
    backgroundColor: Colors.border,
    flex: 1,
    borderRadius: 4,
    marginLeft: 8,
  },
  barFill: {
    height: 8,
    backgroundColor: Colors.star,
    borderRadius: 4,
  },

  reviewCard: {
    marginTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: 20,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: { 
    width: 48, 
    height: 48, 
    borderRadius: 24, 
    marginRight: 14,
  },
  nameDateContainer: { flex: 1 },
  name: { 
    fontSize: 17, 
    fontWeight: "700", 
    color: Colors.text,
    marginBottom: 2,
  },
  date: { 
    fontSize: 13, 
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  starRow: { 
    flexDirection: "row", 
    gap: 3, 
    marginLeft: 12,
  },
  reviewText: { 
    fontSize: 15, 
    color: Colors.text, 
    lineHeight: 22,
  },
});
