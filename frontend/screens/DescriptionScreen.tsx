import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Alert,
} from "react-native";
import { ChevronLeft, MapPin } from "lucide-react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import axios from "axios";
import Colors from "../constants/Colors";
import { RootStackParamList } from "../types";
import { API_BASE_URL } from "../config/ipConfig";

// const API_BASE_URL = "http://192.168.1.17:3002";

// Route types
type DescriptionScreenRouteProp = RouteProp<RootStackParamList, "Description">;

interface DescriptionData {
  name: string;
  description: string;
  location: { city: string; country: string };
  image_tag: string;
  bulletPoints?: string[];
}

const transformData = (mongoData: any): DescriptionData => {
  return {
    name: mongoData.name,
    description: mongoData.description,
    location: mongoData.location,
    image_tag: mongoData.images?.[0] || mongoData.image_tag,
    bulletPoints: [
      "Consectetur magna consectetur",
      "Voluptate magna fugiat tempor incididunt",
      "Aliqua in mollit laboris tempor in ut incididunt",
    ],
  };
};

export default function DescriptionScreen() {
  const navigation = useNavigation();
  const route = useRoute<DescriptionScreenRouteProp>();
  const { propertyId } = route.params;

  const [details, setDetails] = useState<DescriptionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetails = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/properties/${propertyId}`
      );
      setDetails(transformData(response.data));
    } catch (err) {
      console.error("Failed to fetch details:", err);
      setError("Could not load description. Check API and Property ID.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (propertyId) fetchDetails();
  }, [propertyId]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading description...</Text>
      </SafeAreaView>
    );
  }

  if (error || !details) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text style={styles.errorText}>
          {error || "Description not available."}
        </Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.retryButton}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollContainer}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ChevronLeft size={26} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Description</Text>
          <View style={{ width: 26 }} />
        </View>

        {/* Image */}
        <Image source={{ uri: details.image_tag }} style={styles.image} />

        {/* Text */}
        <Text style={styles.description}>{details.description}</Text>

        {/* Location */}
        <View style={styles.locationRow}>
          <MapPin size={18} color={Colors.primary} />
          <Text style={styles.locationText}>
            {details.location.city}, {details.location.country}
          </Text>
          <TouchableOpacity
            onPress={() => Alert.alert("Open Map", "Map feature coming soon!")}
          >
            <Text style={styles.openMap}>Open map</Text>
          </TouchableOpacity>
        </View>

        {/* Bullet list */}
        <View style={styles.bullets}>
          {details.bulletPoints?.map((text, index) => (
            <Text key={index} style={styles.bullet}>
              • {text}
            </Text>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  scrollContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },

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

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    paddingVertical: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.text,
    letterSpacing: 0.3,
  },

  image: {
    width: "100%",
    height: 240,
    borderRadius: 12,
    marginBottom: 20,
  },

  description: {
    fontSize: 16,
    color: Colors.text,
    lineHeight: 24,
    marginBottom: 20,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    padding: 16,
    backgroundColor: Colors.background,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  locationText: {
    fontSize: 15,
    color: Colors.text,
    marginLeft: 8,
    marginRight: 12,
    flex: 1,
    fontWeight: "600",
  },
  openMap: {
    fontSize: 15,
    color: Colors.primary,
    fontWeight: "700",
    textDecorationLine: "underline",
  },

  bullets: {
    marginTop: 8,
    gap: 12,
    marginBottom: 40,
  },
  bullet: {
    fontSize: 16,
    color: Colors.text,
    lineHeight: 24,
    fontWeight: "500",
  },
});
