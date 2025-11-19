import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Heart, Star, Bed } from 'lucide-react-native';
import { Property } from '../types/index';
import Colors from '../constants/Colors';

interface PropertyCardProps {
  property: Property;
  onPress: () => void;
  onFavoritePress: () => void;
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 32;

export default function PropertyCard({

  
  property,
  onPress,
  onFavoritePress,
}: PropertyCardProps) {
  // Đảm bảo isFavorite luôn là boolean, xử lý cả trường hợp string
  const isFav = !!(property.isFavorite === true || (property.isFavorite as any) === 'true');
  
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: property.images[0] }} style={styles.image} />
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={onFavoritePress}
        >
          <Heart
            size={24}
            color={isFav ? Colors.error : Colors.text}
            fill={isFav ? Colors.error : 'none'}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>
            {property.title}
          </Text>
          <View style={styles.ratingContainer}>
            <Star size={16} color={Colors.star} fill={Colors.star} />
            <Text style={styles.rating}>{property.rating.toFixed(1)}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.category}>{property.category}</Text>
          <Text style={styles.price}>
            ${property.pricePerNight}
            <Text style={styles.priceUnit}>/night</Text>
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    backgroundColor: Colors.white,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: 240,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: Colors.white,
    borderRadius: 24,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  priceUnit: {
    fontSize: 14,
    fontWeight: '400',
    color: Colors.textSecondary,
  },
});
