import React, { useState, useEffect } from "react";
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
  Image,
} from "react-native";
import { ChevronLeft, Camera, Eye, EyeOff } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Colors from "../constants/Colors";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";
import { API_BASE_URL } from "../config/ipConfig";

// Regex patterns for validation
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_REGEX = /^[a-zA-ZÀ-ỹ\s]{2,50}$/;
const ZIP_CODE_REGEX = /^[0-9]{5,10}$/;
const PHONE_REGEX = /^(\+84|0)[0-9]{9}$/;

type EditProfileNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function EditProfileScreen() {
  const navigation = useNavigation<EditProfileNavigationProp>();

  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Form fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [location, setLocation] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);
  const [tempAvatarInput, setTempAvatarInput] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Password visibility
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Error states
  const [fullNameError, setFullNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [zipCodeError, setZipCodeError] = useState<string | null>(null);
  const [currentPasswordError, setCurrentPasswordError] = useState<string | null>(null);
  const [newPasswordError, setNewPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);

  // Load user data
  useEffect(() => {
    const loadUser = async () => {
      const storedUser = await AsyncStorage.getItem("userInfo");
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        
        const info = userData.profile_info || {};
        setFullName(info.full_name || "");
        setEmail(userData.email || "");
        setPhone(info.phone || "");
        setAddress(info.address || "");
        setLocation(info.location || "");
        setZipCode(info.zip_code || "");
        setAvatarUrl(info.avatar_url || "");
      }
    };
    loadUser();
  }, []);

  const validate = () => {
    let isValid = true;

    // Reset errors
    setFullNameError(null);
    setEmailError(null);
    setPhoneError(null);
    setAddressError(null);
    setLocationError(null);
    setZipCodeError(null);
    setCurrentPasswordError(null);
    setNewPasswordError(null);
    setConfirmPasswordError(null);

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

    // Validate phone (optional but must be valid if provided)
    if (phone.trim() && !PHONE_REGEX.test(phone.trim())) {
      setPhoneError("Please enter a valid phone number");
      isValid = false;
    }

    // Validate address (optional)
    if (address.trim() && address.trim().length < 5) {
      setAddressError("Please enter a complete address");
      isValid = false;
    }

    // Validate location (optional)
    if (location.trim() && location.trim().length < 2) {
      setLocationError("Please enter a valid location");
      isValid = false;
    }

    // Validate zip code (optional but must be valid if provided)
    if (zipCode.trim() && !ZIP_CODE_REGEX.test(zipCode.trim())) {
      setZipCodeError("Please enter a valid zip code (5-10 digits)");
      isValid = false;
    }

    // Validate password change (only if user wants to change password)
    if (newPassword.trim() || confirmPassword.trim() || currentPassword.trim()) {
      if (!currentPassword.trim()) {
        setCurrentPasswordError("Current password is required to change password");
        isValid = false;
      }

      if (!newPassword.trim()) {
        setNewPasswordError("New password is required");
        isValid = false;
      } else if (newPassword.length < 6) {
        setNewPasswordError("Password must be at least 6 characters");
        isValid = false;
      }

      if (!confirmPassword.trim()) {
        setConfirmPasswordError("Please confirm your new password");
        isValid = false;
      } else if (newPassword !== confirmPassword) {
        setConfirmPasswordError("Passwords do not match");
        isValid = false;
      }
    }

    return isValid;
  };

  const handleSaveChanges = async () => {
    if (!validate()) return;

    setLoading(true);

    try {
      const token = await AsyncStorage.getItem("token");
      
      const updateData: any = {
        email: email.trim(),
        full_name: fullName.trim(),
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
        location: location.trim() || undefined,
        zip_code: zipCode.trim() || undefined,
        avatar_url: avatarUrl || undefined,
      };

      // If password change is requested
      if (currentPassword.trim() && newPassword.trim()) {
        updateData.current_password = currentPassword.trim();
        updateData.new_password = newPassword.trim();
      }

      const response = await axios.put(
        `${API_BASE_URL}/user/profile`,
        updateData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 200) {
        // Update AsyncStorage with new user data
        const updatedUser = {
          ...user,
          email: email.trim(),
          profile_info: {
            ...user.profile_info,
            full_name: fullName.trim(),
            phone: phone.trim(),
            address: address.trim(),
            location: location.trim(),
            zip_code: zipCode.trim(),
            avatar_url: avatarUrl,
          },
        };
        
        await AsyncStorage.setItem("userInfo", JSON.stringify(updatedUser));

        Alert.alert("Success", "Your profile has been updated successfully!", [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]);
      }
    } catch (error: any) {
      const message =
        error.response?.data?.message || "Unable to update profile";
      Alert.alert("Update Failed", message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar Section */}
        <View style={styles.avatarContainer}>
          <View style={styles.avatarWrapper}>
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarPlaceholderText}>
                  {fullName.charAt(0).toUpperCase() || "U"}
                </Text>
              </View>
            )}
            <TouchableOpacity style={styles.cameraButton} onPress={() => { setTempAvatarInput(avatarUrl || ""); setAvatarModalVisible(true); }}>
              <Camera size={20} color={Colors.white} />
            </TouchableOpacity>
          </View>
          <Text style={styles.changePhotoText}>Change Photo</Text>
        </View>

        {/* Avatar URL modal */}
        {avatarModalVisible && (
          <View style={styles.avatarModalOverlay}>
            <View style={styles.avatarModalBox}>
              <Text style={styles.modalTitleSmall}>Set avatar image URL</Text>
              <TextInput
                style={styles.input}
                value={tempAvatarInput}
                onChangeText={setTempAvatarInput}
                placeholder="https://...jpg"
                autoCapitalize="none"
              />
              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12 }}>
                <TouchableOpacity onPress={() => setAvatarModalVisible(false)} style={styles.modalCancelButton}>
                  <Text style={styles.modalButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { setAvatarUrl(tempAvatarInput.trim()); setAvatarModalVisible(false); }} style={[styles.modalSaveButton, { marginLeft: 8 }] }>
                  <Text style={styles.modalButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Form Section */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Personal Information</Text>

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

          {/* Phone */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={[styles.input, !!phoneError && styles.inputError]}
              value={phone}
              onChangeText={(text) => {
                setPhone(text);
                if (phoneError) setPhoneError(null);
              }}
              keyboardType="phone-pad"
            />
            {!!phoneError && <Text style={styles.errorText}>{phoneError}</Text>}
          </View>

          {/* Location */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Location</Text>
            <TextInput
              style={[styles.input, !!locationError && styles.inputError]}
              value={location}
              onChangeText={(text) => {
                setLocation(text);
                if (locationError) setLocationError(null);
              }}
              autoCapitalize="words"
            />
            {!!locationError && <Text style={styles.errorText}>{locationError}</Text>}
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

          {/* Change Password Section */}
          <Text style={[styles.sectionTitle, { marginTop: 32 }]}>Change Password</Text>
          <Text style={styles.sectionSubtitle}>Leave blank if you don't want to change</Text>

          {/* Current Password */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Current Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.input, styles.passwordInput, !!currentPasswordError && styles.inputError]}
                value={currentPassword}
                onChangeText={(text) => {
                  setCurrentPassword(text);
                  if (currentPasswordError) setCurrentPasswordError(null);
                }}
                secureTextEntry={!showCurrentPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowCurrentPassword(!showCurrentPassword)}
              >
                {showCurrentPassword ? (
                  <EyeOff size={20} color={Colors.textSecondary} />
                ) : (
                  <Eye size={20} color={Colors.textSecondary} />
                )}
              </TouchableOpacity>
            </View>
            {!!currentPasswordError && <Text style={styles.errorText}>{currentPasswordError}</Text>}
          </View>

          {/* New Password */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>New Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.input, styles.passwordInput, !!newPasswordError && styles.inputError]}
                value={newPassword}
                onChangeText={(text) => {
                  setNewPassword(text);
                  if (newPasswordError) setNewPasswordError(null);
                }}
                secureTextEntry={!showNewPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? (
                  <EyeOff size={20} color={Colors.textSecondary} />
                ) : (
                  <Eye size={20} color={Colors.textSecondary} />
                )}
              </TouchableOpacity>
            </View>
            {!!newPasswordError && <Text style={styles.errorText}>{newPasswordError}</Text>}
          </View>

          {/* Confirm New Password */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Confirm New Password</Text>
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

          {/* Save Changes Button */}
          <TouchableOpacity
            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
            onPress={handleSaveChanges}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <Text style={styles.saveButtonText}>Save Changes</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.textSecondary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  avatarContainer: {
    alignItems: "center",
    paddingVertical: 32,
    backgroundColor: Colors.background,
  },
  avatarWrapper: {
    position: "relative",
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.border,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarPlaceholderText: {
    fontSize: 48,
    fontWeight: "700",
    color: Colors.white,
  },
  cameraButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: Colors.white,
  },
  changePhotoText: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "600",
  },
  formSection: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 16,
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
  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 12,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
  avatarModalOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarModalBox: {
    width: '90%',
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalTitleSmall: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
    color: Colors.text,
  },
  modalCancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalSaveButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: Colors.primary,
  },
  modalButtonText: {
    color: Colors.text,
    fontWeight: '700',
  },
});
