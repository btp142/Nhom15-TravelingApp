export interface Property {
  id: string;
  title: string;
  // Location Details (Backend: location.city/country)
  city: string;
  country: string;
  location: string; // Trường tổng hợp cho hiển thị (City, Country)

  category: "Beach" | "Mountain" | "Camping" | string;
  rating: number;
  reviews: number;
  pricePerNight: number;

  // Room Details (Backend: room_details.bedrooms/beds/bathrooms)
  bedrooms: number;
  beds: number;
  bathrooms: number;
  guests: number; // guest_capacity

  images: string[];
  facilities: {
    name: string;
    icon: string;
    category?: string;
  }[];
  description: string;

  isFavorite?: boolean; // Frontend state
}

export interface SearchFilters {
  location: string;
  checkIn: Date | null;
  checkOut: Date | null;
  adults: number;
  children: number;
  priceMin: number;
  priceMax: number;
  placeType: string[];
  bedrooms: number;
  beds: number;
  bathrooms: number;
  facilities: string[];
}

export interface Review {
  id: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  date: string;
}

export type RootStackParamList = {
  Splash: undefined;
  Signup: undefined;
  Tabs: undefined;
  Search: undefined;
  SearchResults: {
    location?: string;
    query?: string;
    dates?: string;
    adults?: string;
    children?: string;
  };
  NotFound: undefined;
  Home: undefined;
  PropertyDetailsScreen: { id: string }; // Cần truyền ID
  Reviews: { propertyId: string };
  Facilities: { propertyId: string };
  Description: { propertyId: string };
  CompleteProfile: { phoneNumber: string; country?: string };
  LoginScreen: undefined;
  ConfirmAndPayScreen: { property: Property };
  BookingsScreen: undefined;
  EditProfile: undefined;
  PaymentSuccessScreen: { booking?: any };
  BookingDetailScreen: { bookingId?: string; booking?: any };
  WriteReview: { bookingId: string; propertyId: string };
};
