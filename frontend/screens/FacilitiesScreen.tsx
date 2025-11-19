import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import * as LucideIcons from "lucide-react-native";
import Colors from "../constants/Colors";
import axios from "axios";
import { RootStackParamList } from "../types";
import {API_BASE_URL} from "../config/ipConfig"

type FacilitiesRouteProp = RouteProp<RootStackParamList, "Facilities">;

export default function FacilitiesScreen() {
  const navigation = useNavigation();
  const route = useRoute<FacilitiesRouteProp>();
  const { propertyId } = route.params;

  const [loading, setLoading] = useState(true);
  const [property, setProperty] = useState<any>(null);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const res = await axios.get(
          `${API_BASE_URL}/properties/${propertyId}`
        );
        setProperty(res.data);
      } catch (error) {
        console.error("Error fetching property:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [propertyId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!property) {
    return (
      <View style={styles.center}>
        <Text>Property not found.</Text>
      </View>
    );
  }

  const grouped = groupByCategoryAndSub(property.amenity_ids || []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Facilities & services</Text>
        </View>

        {/* FACILITIES */}
        {grouped["Facility"] && (
          <>
            <Text style={styles.sectionTitle}>Facilities</Text>

            <View style={styles.subParent}>
              <Text style={styles.sub}>{property.guest_capacity} Guests</Text>
              <Text style={styles.sub}>
                {property.room_details.bedrooms} bedroom
              </Text>
              <Text style={styles.sub}>{property.room_details.beds} bed</Text>
              <Text style={styles.sub}>
                {property.room_details.bathrooms} bath
              </Text>
            </View>

            {/* Facility items */}
            {grouped["Facility"][""]?.map((item: any) => renderItem(item))}
          </>
        )}

        {/* SERVICES */}
        {grouped["Service"] && (
          <>
            <Text style={styles.sectionTitle}>Services</Text>

            {Object.keys(grouped["Service"]).map((sub) => (
              <View key={sub} style={{ marginBottom: 16 }}>
                {sub ? <Text style={styles.subSection}>{sub}</Text> : null}
                {grouped["Service"][sub].map((item: any) => renderItem(item))}
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/* === Helper Functions === */
function groupByCategoryAndSub(data: any[]) {
  const grouped: Record<string, Record<string, any[]>> = {};

  data.forEach((a) => {
    const cat = a.category || "Other";
    const sub = a.subCategory || "";
    if (!grouped[cat]) grouped[cat] = {};
    if (!grouped[cat][sub]) grouped[cat][sub] = [];
    grouped[cat][sub].push(a);
  });

  return grouped;
}

function renderItem(item: any) {
  const IconComp = (LucideIcons as any)[item.icon] || LucideIcons.CheckCircle;
  return (
    <View key={item._id} style={styles.item}>
      <IconComp size={20} color={Colors.text} />
      <Text style={styles.itemText}>{item.name}</Text>
    </View>
  );
}

/* === Styles === */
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

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    marginBottom: 12,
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

  sectionTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.text,
    marginTop: 16,
    marginBottom: 16,
    letterSpacing: 0.2,
  },
  subParent: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    marginBottom: 20,
    padding: 16,
    backgroundColor: Colors.background,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sub: {
    fontSize: 15,
    color: Colors.text,
    fontWeight: "600",
  },
  subSection: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.primary,
    marginTop: 12,
    marginBottom: 10,
    letterSpacing: 0.2,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 14,
  },
  itemText: {
    fontSize: 16,
    color: Colors.text,
    fontWeight: "500",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.white,
  },
});
