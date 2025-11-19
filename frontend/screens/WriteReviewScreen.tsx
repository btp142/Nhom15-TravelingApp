import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  SafeAreaView,
  Alert,
} from "react-native";
import { Star, ChevronLeft } from "lucide-react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Colors from "../constants/Colors";
import { RootStackParamList } from "../types";
import { API_BASE_URL } from "../config/ipConfig";

type WriteReviewRouteProp = RouteProp<RootStackParamList, "WriteReview">;

export default function WriteReviewScreen() {
  const navigation = useNavigation();
  const route = useRoute<WriteReviewRouteProp>();
  const { bookingId, propertyId } = route.params;

  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!bookingId) return;
    if (rating < 1 || rating > 5) return Alert.alert("Rating must be between 1 and 5");
    if (!comment.trim()) return Alert.alert("Please add a comment");

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("token");
      await axios.post(
        `${API_BASE_URL}/bookings/${bookingId}/review`,
        { rating, comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert("Thank you!", "Your review has been submitted.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      console.error("Failed to submit review", err);
      const msg = err?.response?.data?.message || "Failed to submit review";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Write a review</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.label}>Your rating</Text>
        <View style={styles.starRow}>
          {[1, 2, 3, 4, 5].map((s) => (
            <TouchableOpacity key={s} onPress={() => setRating(s)}>
              <Star
                size={36}
                color={s <= rating ? Colors.star : Colors.border}
                fill={s <= rating ? Colors.star : "none"}
                style={{ marginHorizontal: 6 }}
              />
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { marginTop: 18 }]}>Your review</Text>
        <TextInput
          style={styles.input}
          value={comment}
          onChangeText={setComment}
          multiline
          numberOfLines={5}
          placeholder="Share your experience..."
        />

        <TouchableOpacity style={styles.submitBtn} onPress={submit} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>Submit review</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: { flex: 1, textAlign: "center", fontSize: 18, fontWeight: "800", color: Colors.text },
  content: { padding: 16 },
  label: { color: Colors.textSecondary, fontWeight: "700", marginBottom: 8 },
  starRow: { flexDirection: "row", justifyContent: "center", marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 12,
    textAlignVertical: "top",
    minHeight: 120,
    backgroundColor: Colors.background,
  },
  submitBtn: {
    marginTop: 18,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  submitText: { color: "#fff", fontWeight: "800" },
});
