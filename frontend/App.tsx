import React, { useEffect } from "react";
// import { StatusBar } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import SplashScreen from "./screens/SplashScreen";
import SignUpScreen from "./screens/SignupScreen";
import TabsNavigator from "./screens/tabs/TabsNavigator";
import SearchScreen from "./screens/SearchScreen";
import SearchResultsScreen from "./screens/SearchResultsScreen";
import NotFoundScreen from "./screens/NotFoundScreen";
import PropertyDetailsScreen from "./screens/PropertyDetailsScreen";
import DescriptionScreen from "./screens/DescriptionScreen";
import ReviewsScreen from "./screens/ReviewsScreen";
import WriteReviewScreen from "./screens/WriteReviewScreen";
import FacilitiesScreen from "./screens/FacilitiesScreen";
import ConfirmAndPayScreen from "./screens/ConfirmAndPayScreen";
import PaymentSuccessScreen from "./screens/PaymentSuccessScreen";
import BookingDetailScreen from "./screens/BookingDetailScreen";
import CompleteProfileScreen from "./screens/CompleteProfileScreen";
import LoginScreen from "./screens/LoginScreen";
import EditProfileScreen from "./screens/EditProfileScreen";
import { setupSessionManager } from "./utils/sessionManager";


const Stack = createNativeStackNavigator();

const App = () => {
  // Setup session manager để theo dõi thời gian không hoạt động
  useEffect(() => {
    const cleanup = setupSessionManager();
    return cleanup;
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Splash" component={SplashScreen} />
          <Stack.Screen name="Signup" component={SignUpScreen} />
          <Stack.Screen name="Tabs" component={TabsNavigator} />
        <Stack.Screen name="Search" component={SearchScreen} />
        <Stack.Screen name="SearchResults" component={SearchResultsScreen} />
        <Stack.Screen name="NotFound" component={NotFoundScreen} />
        <Stack.Screen
          name="PropertyDetailsScreen"
          component={PropertyDetailsScreen}
        />
        <Stack.Screen name="Description" component={DescriptionScreen} />
        <Stack.Screen name="Reviews" component={ReviewsScreen} />
  <Stack.Screen name="WriteReview" component={WriteReviewScreen} />
        <Stack.Screen name="Facilities" component={FacilitiesScreen} />
        <Stack.Screen
          name="ConfirmAndPayScreen"
          component={ConfirmAndPayScreen}
        />
        <Stack.Screen
          name="PaymentSuccessScreen"
          component={PaymentSuccessScreen}
        />
        <Stack.Screen name="BookingDetailScreen" component={BookingDetailScreen} />
        <Stack.Screen
          name="CompleteProfile"
          component={CompleteProfileScreen}
        />
        <Stack.Screen name="LoginScreen" component={LoginScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      </Stack.Navigator>

      <StatusBar style="auto" />
    </NavigationContainer>
    </SafeAreaProvider>
  );
};

export default App;
