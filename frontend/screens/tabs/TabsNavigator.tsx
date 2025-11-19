import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Search, Heart, Calendar, Mail, User } from 'lucide-react-native';
import Colors from '../../constants/Colors';
import HomeScreen from './HomeScreen';
import FavoritesScreen from './FavoritesScreen';
import BookingsScreen from './BookingsScreen';
import InboxScreen from './InboxScreen';
import ProfileScreen from './ProfileScreen';

const Tab = createBottomTabNavigator();

export default function TabsNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true, // ✅ bật hiển thị label
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarLabelPosition: 'below-icon', // ✅ label nằm dưới icon
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: Colors.border,
          height: 70, // ✅ tăng chiều cao để tránh bị cắt label
          paddingBottom: 8, // ✅ thêm padding dưới
          paddingTop: 4,
          backgroundColor: Colors.white,
        },
        tabBarLabelStyle: {
          fontSize: 12,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Search', // ✅ dùng tabBarLabel thay vì title
          tabBarIcon: ({ size, color }) => <Search size={22} color={color} />,
        }}
      />
      <Tab.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          tabBarLabel: 'My lists',
          tabBarIcon: ({ size, color }) => <Heart size={22} color={color} />,
        }}
      />
      <Tab.Screen
        name="Bookings"
        component={BookingsScreen}
        options={{
          tabBarLabel: 'Booking',
          tabBarIcon: ({ size, color }) => <Calendar size={22} color={color} />,
        }}
      />
      <Tab.Screen
        name="Inbox"
        component={InboxScreen}
        options={{
          tabBarLabel: 'Inbox',
          tabBarIcon: ({ size, color }) => <Mail size={22} color={color} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ size, color }) => <User size={22} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}
