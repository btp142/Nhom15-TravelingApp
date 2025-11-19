import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Waves, Mountain, Tent } from 'lucide-react-native';
import Colors from '../constants/Colors';

interface CategoryTabsProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

const categories = [
  { id: 'Beach', label: 'Beach', icon: Waves },
  { id: 'Mountain', label: 'Mountain', icon: Mountain },
  { id: 'Camping', label: 'Camping', icon: Tent },
];

export default function CategoryTabs({
  selectedCategory,
  onSelectCategory,
}: CategoryTabsProps) {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {categories.map((category) => {
          const Icon = category.icon;
          const isSelected = selectedCategory === category.id;

          return (
            <TouchableOpacity
              key={category.id}
              style={[styles.tab, isSelected && styles.tabSelected]}
              onPress={() => onSelectCategory(category.id)}
            >
              <Icon
                size={24}
                color={isSelected ? Colors.primary : Colors.textSecondary}
              />
              <Text
                style={[styles.tabText, isSelected && styles.tabTextSelected]}
              >
                {category.label}
              </Text>
              {isSelected && <View style={styles.indicator} />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 24,
  },
  tab: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    position: 'relative',
    marginLeft:33
  },
  tabSelected: {
    // Selected state handled by indicator
  },
  tabText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  tabTextSelected: {
    color: Colors.primary,
    fontWeight: '600',
  },
  indicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
});
