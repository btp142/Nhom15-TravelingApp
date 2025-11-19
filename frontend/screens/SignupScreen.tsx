import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  StatusBar,
  Modal,
  FlatList,
} from "react-native";
import { Apple, Facebook, ChevronDown } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import Colors from "../constants/Colors";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";

type SignUpScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "Signup"
>;

const countries = [
  { flag: "🇻🇳", name: "Vietnam", code: "+84", regex: /^(\+84|0)[0-9]{9}$/ },
  { flag: "🇺🇸", name: "USA", code: "+1", regex: /^(\+1)[0-9]{10}$/ },
  { flag: "🇬🇧", name: "England", code: "+44", regex: /^(\+44)[0-9]{10}$/ },
];

export default function SignUpScreen() {
  const navigation = useNavigation<SignUpScreenNavigationProp>();
  const [selectedCountry, setSelectedCountry] = useState(countries[0]);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleContinue = () => {
    const fullPhone = `${selectedCountry.code}${phoneNumber.replace(/^0/, "")}`;
    const isValid = selectedCountry.regex.test(fullPhone);

    if (!isValid) {
      setError(`❌ Invalid phone number for ${selectedCountry.name}`);
      return;
    }
    setError(null);
    navigation.navigate("CompleteProfile", {
      phoneNumber: fullPhone,
      country: selectedCountry.name,
    });
  };

  const handleLogin = () => navigation.navigate("LoginScreen" as never);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.content}>
        <Text style={styles.title}>Create an account</Text>

        <View style={styles.form}>
          <Text style={styles.label}>Enter your mobile number:</Text>

          {/* Country selector with dropdown */}
          <View style={styles.phoneInputContainer}>
            <TouchableOpacity
              style={styles.countrySelector}
              onPress={() => setDropdownVisible(true)}
            >
              <Text style={styles.flag}>{selectedCountry.flag}</Text>
              <Text style={styles.countryCode}>{selectedCountry.code}</Text>
              <ChevronDown size={16} color={Colors.text} />
            </TouchableOpacity>

            <TextInput
              style={styles.phoneInput}
              placeholder="Mobile number"
              placeholderTextColor={Colors.textSecondary}
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType="phone-pad"
            />
          </View>

          {error && <Text style={styles.errorText}>{error}</Text>}

          {/* Continue button */}
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social Login Buttons */}
          <TouchableOpacity style={styles.socialButton}>
            <Apple size={24} color={Colors.text} />
            <Text style={styles.socialButtonText}>Continue with Apple</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.socialButton, styles.facebookButton]}
          >
            <Facebook size={24} color="#1877F2" />
            <Text style={[styles.socialButtonText, styles.facebookButtonText]}>
              Continue with Facebook
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.socialButton, styles.googleButton]}>
            <View style={styles.googleIcon}>
              <Text style={styles.googleIconText}>G</Text>
            </View>
            <Text style={[styles.socialButtonText, styles.googleButtonText]}>
              Continue with Google
            </Text>
          </TouchableOpacity>

          <Text style={styles.termsText}>
            By signing up, you agree to our{" "}
            <Text style={styles.link}>Terms of Service</Text> and{" "}
            <Text style={styles.link}>Privacy Policy.</Text>
          </Text>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Already have an account?{" "}
          <Text style={styles.loginLink} onPress={handleLogin}>
            Log in
          </Text>
        </Text>
      </View>

      {/* Dropdown Modal */}
      {/* <Modal visible={dropdownVisible} transparent animationType="fade"> */}
      <Modal visible={dropdownVisible} transparent={true} animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={() => setDropdownVisible(false)}
          activeOpacity={1}
        >
          <View style={styles.dropdown}>
            <FlatList
              data={countries}
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.dropdownItem,
                    selectedCountry.code === item.code &&
                      styles.dropdownItemActive,
                  ]}
                  onPress={() => {
                    setSelectedCountry(item);
                    setDropdownVisible(false);
                  }}
                >
                  <Text style={styles.flag}>{item.flag}</Text>
                  <Text style={styles.dropdownText}>{item.name}</Text>
                  <Text style={styles.dropdownCode}>{item.code}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 40 },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 32,
  },
  form: { flex: 1 },
  label: { fontSize: 16, color: Colors.text, marginBottom: 16 },
  phoneInputContainer: { flexDirection: "row", gap: 12, marginBottom: 24 },
  countrySelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  flag: { fontSize: 22 },
  countryCode: { fontSize: 15, fontWeight: "600", color: Colors.text },
  phoneInput: {
    flex: 1,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.text,
  },
  errorText: {
    color: "#e74c3c",
    fontSize: 13,
    marginBottom: 12,
    marginLeft: 6,
  },
  continueButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 24,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    marginHorizontal: 16,
    color: Colors.textSecondary,
    fontSize: 14,
  },
  continueButtonText: { fontSize: 16, fontWeight: "700", color: Colors.white },
  orText: {
    textAlign: "center",
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  socialButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingVertical: 14,
    marginBottom: 12,
    gap: 12,
  },
  socialButtonText: { fontSize: 16, fontWeight: "600", color: Colors.text },
  facebookButton: { borderColor: "#1877F2" },
  facebookButtonText: { color: "#1877F2" },
  googleButton: { borderColor: "#DB4437" },
  googleButtonText: { color: "#DB4437" },
  googleIcon: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: "#DB4437",
    justifyContent: "center",
    alignItems: "center",
  },
  googleIconText: { fontSize: 16, fontWeight: "700", color: Colors.white },
  termsText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 24,
  },
  link: { color: Colors.text, textDecorationLine: "underline" },
  footer: { padding: 24, paddingBottom: 0, alignItems: "center" },
  footerText: { fontSize: 16, color: Colors.text },
  loginLink: { color: Colors.primary, fontWeight: "600" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  dropdown: {
    backgroundColor: "#fff",
    borderRadius: 12,
    width: "80%",
    paddingVertical: 10,
    elevation: 8,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    justifyContent: "space-between",
  },
  dropdownItemActive: { backgroundColor: "#f6f6f6" },
  dropdownText: { fontSize: 16, color: Colors.text, flex: 1, marginLeft: 8 },
  dropdownCode: { color: Colors.textSecondary },
});
