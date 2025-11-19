import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Alert,
  ActivityIndicator,
} from "react-native";
import { MapPin, Eye, EyeOff } from "lucide-react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Colors from "../constants/Colors";
import { RootStackParamList } from "../types";
import { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack";
import { API_BASE_URL } from "../config/ipConfig";

// Regex patterns for validation
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_REGEX = /^[a-zA-ZÀ-ỹ\s]{2,50}$/;
const ZIP_CODE_REGEX = /^[0-9]{5,10}$/;

type CompleteProfileProps = NativeStackScreenProps<
  RootStackParamList,
  "CompleteProfile"
>;

// const API_BASE_URL = "http://192.168.1.17:3002";


export default function CompleteProfileScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<CompleteProfileProps["route"]>();
  const { phoneNumber } = route.params;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [address, setAddress] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Password visibility toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Error states
  const [fullNameError, setFullNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [zipCodeError, setZipCodeError] = useState<string | null>(null);

  const validate = () => {
    let isValid = true;
    
    // Reset errors
    setFullNameError(null);
    setEmailError(null);
    setPasswordError(null);
    setConfirmPasswordError(null);
    setAddressError(null);
    setZipCodeError(null);

    // Validate full name
    if (!fullName.trim()) {
      setFullNameError("Full name is required");
      isValid = false;
    } else if (!NAME_REGEX.test(fullName.trim())) {
      setFullNameError("Please enter a valid name (2-50 characters)");
      isValid = false;
    }

    // Validate email
    if (!email.trim()) {
      setEmailError("Email is required");
      isValid = false;
    } else if (!EMAIL_REGEX.test(email.trim())) {
      setEmailError("Please enter a valid email address");
      isValid = false;
    }

    // Validate password
    if (!password.trim()) {
      setPasswordError("Password is required");
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      isValid = false;
    }

    // Validate confirm password
    if (!confirmPassword.trim()) {
      setConfirmPasswordError("Please confirm your password");
      isValid = false;
    } else if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match");
      isValid = false;
    }

    // Validate address
    if (!address.trim()) {
      setAddressError("Address is required");
      isValid = false;
    } else if (address.trim().length < 5) {
      setAddressError("Please enter a complete address");
      isValid = false;
    }

    // Validate zip code
    if (!zipCode.trim()) {
      setZipCodeError("Zip code is required");
      isValid = false;
    } else if (!ZIP_CODE_REGEX.test(zipCode.trim())) {
      setZipCodeError("Please enter a valid zip code (5-10 digits)");
      isValid = false;
    }

    return isValid;
  };

  const handleFinishSetup = async () => {
    if (!validate()) return;

    setLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/auth/signup`, {
        email: email.trim(),
        password: password.trim(),
        mobile_number: phoneNumber,
        full_name: fullName.trim(),
        address: address.trim(),
        zip_code: zipCode.trim(),
        location: "Vietnam",
      });

      if (response.status === 201) {
        // Lưu token và user info để tự động đăng nhập
        if (response.data?.token) {
          await AsyncStorage.setItem("token", response.data.token);
          await AsyncStorage.setItem("lastActiveTime", Date.now().toString());
          if (response.data?.user) {
            await AsyncStorage.setItem("userInfo", JSON.stringify(response.data.user));
          }
        }
        
        Alert.alert("Success", "Your account has been created successfully!", [
          {
            text: "OK",
            onPress: () => {
              // Chuyển thẳng đến Home thay vì Login
              navigation.reset({
                index: 0,
                routes: [{ name: "Tabs" as never }],
              });
            },
          },
        ]);
      }
    } catch (error: any) {
      const message =
        error.response?.data?.message || "Unable to connect to server";
      Alert.alert("Registration Failed", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo Section */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <MapPin size={48} color={Colors.primary} strokeWidth={2.5} />
          </View>
          <Text style={styles.appName}>TravelEase</Text>
          <Text style={styles.subtitle}>Complete Your Profile</Text>
          <Text style={styles.phoneHint}>Phone: {phoneNumber}</Text>
        </View>

        {/* Form Section */}
        <View style={styles.formSection}>
          {/* Full Name */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={[styles.input, !!fullNameError && styles.inputError]}
              value={fullName}
              onChangeText={(text) => {
                setFullName(text);
                if (fullNameError) setFullNameError(null);
              }}
              autoCapitalize="words"
            />
            {!!fullNameError && <Text style={styles.errorText}>{fullNameError}</Text>}
          </View>

          {/* Email */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={[styles.input, !!emailError && styles.inputError]}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (emailError) setEmailError(null);
              }}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {!!emailError && <Text style={styles.errorText}>{emailError}</Text>}
          </View>

          {/* Password */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.input, styles.passwordInput, !!passwordError && styles.inputError]}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (passwordError) setPasswordError(null);
                }}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={20} color={Colors.textSecondary} />
                ) : (
                  <Eye size={20} color={Colors.textSecondary} />
                )}
              </TouchableOpacity>
            </View>
            {!!passwordError && <Text style={styles.errorText}>{passwordError}</Text>}
          </View>

          {/* Confirm Password */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Confirm Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.input, styles.passwordInput, !!confirmPasswordError && styles.inputError]}
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (confirmPasswordError) setConfirmPasswordError(null);
                }}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <EyeOff size={20} color={Colors.textSecondary} />
                ) : (
                  <Eye size={20} color={Colors.textSecondary} />
                )}
              </TouchableOpacity>
            </View>
            {!!confirmPasswordError && <Text style={styles.errorText}>{confirmPasswordError}</Text>}
          </View>

          {/* Address */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Address</Text>
            <TextInput
              style={[styles.input, !!addressError && styles.inputError]}
              value={address}
              onChangeText={(text) => {
                setAddress(text);
                if (addressError) setAddressError(null);
              }}
              autoCapitalize="words"
            />
            {!!addressError && <Text style={styles.errorText}>{addressError}</Text>}
          </View>

          {/* Zip Code */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Zip Code</Text>
            <TextInput
              style={[styles.input, !!zipCodeError && styles.inputError]}
              value={zipCode}
              onChangeText={(text) => {
                setZipCode(text);
                if (zipCodeError) setZipCodeError(null);
              }}
              keyboardType="numeric"
              maxLength={10}
            />
            {!!zipCodeError && <Text style={styles.errorText}>{zipCodeError}</Text>}
          </View>

          {/* Complete Account Button */}
          <TouchableOpacity
            style={[styles.completeButton, loading && styles.completeButtonDisabled]}
            onPress={handleFinishSetup}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <Text style={styles.completeButtonText}>Complete Account</Text>
            )}
          </TouchableOpacity>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  logoContainer: {
    alignItems: "center",
    paddingTop: 40,
    paddingBottom: 20,
    paddingHorizontal: 24,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: `${Colors.primary}15`,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  appName: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 4,
    fontWeight: "500",
  },
  phoneHint: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "600",
  },
  formSection: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.text,
  },
  inputError: {
    borderColor: Colors.error,
  },
  passwordContainer: {
    position: "relative",
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeIcon: {
    position: "absolute",
    right: 16,
    top: 14,
    padding: 4,
  },
  errorText: {
    color: Colors.error,
    fontSize: 13,
    marginTop: 6,
    marginLeft: 4,
  },
  completeButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 12,
  },
  completeButtonDisabled: {
    opacity: 0.6,
  },
  completeButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
});
