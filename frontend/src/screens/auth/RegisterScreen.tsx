import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  Pressable,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import CountryPicker, {
  Country,
  CountryCode,
} from "react-native-country-picker-modal";
import {
  parsePhoneNumberFromString,
  isSupportedCountry,
  CountryCode as PhoneCountryCode,
} from "libphonenumber-js";
import axios from "axios";

import authApi from "../../api/authApi";
import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";

export default function RegisterScreen() {
  const navigation = useNavigation<any>();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  // Ethiopia is the default country.
  // Use the picker's own CountryCode type for the UI state.
  const [countryCode, setCountryCode] = useState<CountryCode>("ET");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Keep the navigation timeout so it can be cleared on unmount.
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  // Handle selected country safely.
  const handleCountrySelect = (country: Country) => {
    const selectedCountryCode = country.cca2;

    if (!isSupportedCountry(selectedCountryCode)) {
      setError("Phone number validation is not supported for this country.");
      return;
    }

    setCountryCode(selectedCountryCode);
    setError("");
  };

  const handleRegister = async () => {
    setError("");
    setSuccess("");

    if (!fullName.trim() || !email.trim() || !password) {
      setError("Please complete all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    // Validate phone number according to the selected country.
    let formattedPhoneNumber: string | undefined;

    if (phoneNumber.trim()) {
      const parsedPhone = parsePhoneNumberFromString(
        phoneNumber.trim(),
        countryCode as PhoneCountryCode
      );

      if (!parsedPhone || !parsedPhone.isValid()) {
        setError("Please enter a valid phone number for the selected country.");
        return;
      }

      // Save phone number in international E.164 format.
      formattedPhoneNumber = parsedPhone.number;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await authApi.register({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone_number: formattedPhoneNumber,
      });

      if (!response.success) {
        setError(response.message || "Registration failed.");
        return;
      }

      setSuccess(
        "Your student account has been created successfully. Please sign in."
      );

      timeoutRef.current = setTimeout(() => {
        navigation.navigate("Login");
      }, 1200);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Unable to connect to the server. Please try again."
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Ionicons name="person-add-outline" size={35} color="#FFFFFF" />
          </View>

          <Text style={styles.brand}>INJIBARA UNIVERSITY</Text>

          <Text style={styles.headerTitle}>Create Your Account</Text>

          <Text style={styles.headerSubtitle}>
            Join the Campus Life & Services community.
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.title}>Student Registration</Text>

          <Text style={styles.description}>
            Enter your information to create your student account.
          </Text>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={19} color="#DC2626" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {success ? (
            <View style={styles.successBox}>
              <Ionicons
                name="checkmark-circle-outline"
                size={19}
                color="#15803D"
              />
              <Text style={styles.successText}>{success}</Text>
            </View>
          ) : null}

          {/* Full Name */}
          <Text style={styles.label}>Full Name *</Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name="person-outline"
              size={19}
              color={COLORS.textSecondary}
            />

            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              placeholderTextColor={COLORS.textSecondary}
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
              editable={!loading}
            />
          </View>

          {/* Email */}
          <Text style={styles.label}>Email Address *</Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name="mail-outline"
              size={19}
              color={COLORS.textSecondary}
            />

            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor={COLORS.textSecondary}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />
          </View>

          {/* Phone Number */}
          <Text style={styles.label}>Phone Number</Text>

          <View style={styles.phoneInputContainer}>
            <View pointerEvents={loading ? "none" : "auto"}>
              <CountryPicker
                countryCode={countryCode}
                withFilter
                withFlag
                withEmoji
                withCallingCodeButton
                withAlphaFilter
                onSelect={handleCountrySelect}
              />
            </View>

            <View style={styles.phoneDivider} />

            <TextInput
              style={styles.phoneInput}
              placeholder="Enter phone number"
              placeholderTextColor={COLORS.textSecondary}
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType="phone-pad"
              editable={!loading}
            />
          </View>

          <Text style={styles.phoneHint}>
            Select your country flag and enter your phone number.
          </Text>

          {/* Password */}
          <Text style={styles.label}>Password *</Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name="lock-closed-outline"
              size={19}
              color={COLORS.textSecondary}
            />

            <TextInput
              style={styles.input}
              placeholder="Minimum 8 characters"
              placeholderTextColor={COLORS.textSecondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              editable={!loading}
            />

            <Pressable
              onPress={() => setShowPassword(!showPassword)}
              disabled={loading}
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={21}
                color={COLORS.textSecondary}
              />
            </Pressable>
          </View>

          {/* Confirm Password */}
          <Text style={styles.label}>Confirm Password *</Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name="shield-checkmark-outline"
              size={19}
              color={COLORS.textSecondary}
            />

            <TextInput
              style={styles.input}
              placeholder="Re-enter your password"
              placeholderTextColor={COLORS.textSecondary}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              editable={!loading}
            />
          </View>

          {/* Register Button */}
          <Pressable
            style={[styles.registerButton, loading && styles.disabledButton]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.registerButtonText}>
                  Create Student Account
                </Text>

                <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
              </>
            )}
          </Pressable>

          {/* Login Link */}
          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account?</Text>

            <Pressable
              onPress={() => navigation.navigate("Login")}
              disabled={loading}
            >
              <Text style={styles.loginLink}> Sign In</Text>
            </Pressable>
          </View>

          <Text style={styles.note}>
            Staff, administrators and authorized guests receive their
            accounts through the university's authorized account process.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 30,
    paddingBottom: 35,
    paddingHorizontal: SPACING.lg,
    alignItems: "center",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  logoContainer: {
    width: 68,
    height: 68,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  brand: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 2,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "800",
    marginTop: 12,
    textAlign: "center",
  },
  headerSubtitle: {
    color: "#E1EAF7",
    fontSize: 13,
    marginTop: 8,
    textAlign: "center",
  },
  formContainer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: 25,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 24,
    fontWeight: "800",
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 7,
    marginBottom: 15,
  },
  label: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 15,
    marginBottom: 8,
  },
  inputContainer: {
    height: 53,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 11,
    backgroundColor: COLORS.white,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  input: {
    flex: 1,
    height: "100%",
    color: COLORS.textPrimary,
    fontSize: 13,
  },
  phoneInputContainer: {
    height: 53,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 11,
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  phoneDivider: {
    width: 1,
    height: 27,
    backgroundColor: COLORS.border,
    marginHorizontal: 10,
  },
  phoneInput: {
    flex: 1,
    height: "100%",
    color: COLORS.textPrimary,
    fontSize: 13,
  },
  phoneHint: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 7,
  },
  registerButton: {
    height: 54,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 25,
  },
  disabledButton: {
    opacity: 0.65,
  },
  registerButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: "#FEE2E2",
    padding: 12,
    borderRadius: 10,
  },
  errorText: {
    flex: 1,
    color: "#B91C1C",
    fontSize: 12,
    lineHeight: 18,
  },
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: "#DCFCE7",
    padding: 12,
    borderRadius: 10,
  },
  successText: {
    flex: 1,
    color: "#166534",
    fontSize: 12,
    lineHeight: 18,
  },
  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 22,
    flexWrap: "wrap",
  },
  loginText: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  loginLink: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "800",
  },
  note: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 23,
    paddingHorizontal: 5,
  },
});