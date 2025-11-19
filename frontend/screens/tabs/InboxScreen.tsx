import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from "react-native";
import {
  Search,
  User,
  Folder,
  Pencil,
  Star,
  ArrowLeft,
} from "lucide-react-native";
import Colors from "../../constants/Colors";
import { useNavigation } from "@react-navigation/native";

export default function InboxScreen() {
  const navigation = useNavigation();
  const [search, setSearch] = useState("");

  const messages = [
    {
      id: "1",
      sender: "Joan Toralba",
      subject: "Re: Don’t forget to send photos!",
      message: "So jealous of your trip. Don’t forget to share...",
      time: "5m",
      avatar: "https://randomuser.me/api/portraits/women/52.jpg",
      unread: true,
      starred: false,
    },
    {
      id: "2",
      sender: "Eric, Lizzy & Kelly",
      subject: "Re: On top of the world",
      message: "Kevin, I was able to make it and I liked what...",
      time: "5m",
      avatar: "https://randomuser.me/api/portraits/men/19.jpg",
      unread: true,
      starred: false,
    },
    {
      id: "3",
      sender: "Emma Johnston",
      subject: "Saturday Brunch",
      message: "Hey girls, we need to catch up. Should I bring...",
      time: "1h",
      avatar: "https://randomuser.me/api/portraits/women/33.jpg",
      unread: false,
      starred: false,
    },
    {
      id: "4",
      sender: "Robbie",
      subject: "Your travel itinerary",
      message: "This is your most recent travel information...",
      time: "3h",
      avatar: "https://randomuser.me/api/portraits/men/50.jpg",
      unread: false,
      starred: true,
    },
    {
      id: "5",
      sender: "Galina",
      subject: "In case you haven’t heard it yet",
      message: "Here’s that song I was telling you about...",
      time: "1d",
      avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      unread: false,
      starred: false,
    },
    {
      id: "6",
      sender: "Ruth Stewart",
      subject: "Back from Maui",
      message: "I have so many photos from the trip that I want...",
      time: "1d",
      avatar: "https://randomuser.me/api/portraits/women/25.jpg",
      unread: false,
      starred: false,
    },
  ];

  const filtered = messages.filter((msg) =>
    msg.sender.toLowerCase().includes(search.toLowerCase())
  );

  const renderItem = ({ item }: any) => (
    <TouchableOpacity style={styles.messageItem}>
      <Image source={{ uri: item.avatar }} style={styles.avatar} />
      <View style={styles.messageContent}>
        <View style={styles.topRow}>
          <Text
            style={[
              styles.sender,
              item.unread && { fontWeight: "700", color: Colors.text },
            ]}
          >
            {item.sender}
          </Text>
          <Text style={styles.time}>{item.time}</Text>
        </View>

        <Text
          style={[
            styles.subject,
            item.unread && { fontWeight: "600", color: Colors.text },
          ]}
        >
          {item.subject}
        </Text>
        <Text style={styles.preview}>{item.message}</Text>
      </View>

      {item.unread && <View style={styles.unreadDot} />}
      {item.starred && <Star size={16} color="#f1c40f" fill="#f1c40f" />}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#6C63FF" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ArrowLeft size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Inbox (3)</Text>
        </View>

        <View style={styles.headerIcons}>
          <User size={22} color="#fff" />
          <Folder size={22} color="#fff" style={{ marginLeft: 16 }} />
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <Search size={18} color={Colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search"
          placeholderTextColor={Colors.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Message List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
      />

      {/* Compose Button */}
      <TouchableOpacity style={styles.composeButton}>
        <Pencil size={24} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  header: {
    backgroundColor: "#00BCD4",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  headerIcons: { flexDirection: "row", alignItems: "center" },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f3f3f3",
    margin: 12,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 15, color: Colors.text },
  listContent: { paddingHorizontal: 12 },
  messageItem: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingVertical: 12,
    position: "relative",
  },
  avatar: { width: 46, height: 46, borderRadius: 23, marginRight: 12 },
  messageContent: { flex: 1 },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sender: { fontSize: 15, color: Colors.text },
  time: { fontSize: 13, color: Colors.textSecondary },
  subject: { fontSize: 14, color: Colors.textSecondary },
  preview: { fontSize: 13, color: Colors.textSecondary },
  unreadDot: {
    width: 8,
    height: 8,
    backgroundColor: Colors.primary,
    borderRadius: 4,
    position: "absolute",
    left: 0,
    top: 20,
  },
  composeButton: {
    position: "absolute",
    right: 20,
    bottom: 30,
    backgroundColor: Colors.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 4,
  },
});
