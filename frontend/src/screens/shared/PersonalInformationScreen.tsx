import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";

import { COLORS } from "../../theme/colors";
import { RootState, AppDispatch } from "../../store/store";
import { updateUser } from "../../store/slices/authSlice";
import userApi from "../../api/userApi";

const PersonalInformationScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  // 1. DEBUG: Let's see exactly what is inside your Redux store
  const authState = useSelector((state: RootState) => state.auth);
  console.log("🔍 FULL REDUX AUTH STATE:", authState);

  // 2. Fallbacks in case your token/user are saved under different names
  const user = authState?.user || (authState as any)?.currentUser;
  const accessToken = authState?.accessToken || (authState as any)?.token || (authState as any)?.jwt;

  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phone_number ?? "");

  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    phoneNumber?: string;
  }>({});

  useEffect(() => {
    setFullName(user?.full_name ?? "");
    setEmail(user?.email ?? "");
    setPhoneNumber(user?.phone_number ?? "");
  }, [user]);

  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    } else if (fullName.trim().length < 3) {
      newErrors.fullName = "Full name must contain at least 3 characters.";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!emailPattern.test(email.trim())) {
      newErrors.email = "Enter a valid email address.";
    }

    const cleanedPhone = phoneNumber.trim();
    if (cleanedPhone && !/^[0-9+\-\s()]{7,20}$/.test(cleanedPhone)) {
      newErrors.phoneNumber = "Enter a valid phone number.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    console.log("🖱️ Save button pressed!", {
      hasUser: !!user,
      hasToken: !!accessToken,
      fullName,
      email,
      phoneNumber,
    });

    if (!user) {
      // Using window.alert for web visibility
      if (Platform.OS === "web") {
        window.alert("Account unavailable: User data is missing. Please log in again.");
      } else {
        Alert.alert("Account unavailable", "User data is missing. Please log in again.");
      }
      return;
    }

    if (!accessToken) {
      if (Platform.OS === "web") {
        window.alert("Session expired: Access token is missing. Please log in again.");
      } else {
        Alert.alert("Session expired", "Access token is missing. Please log in again.");
      }
      return;
    }

    if (!validateForm()) {
      console.log("⚠️ Form validation failed.");
      return;
    }

    const hasChanges =
      fullName.trim() !== (user?.full_name ?? "") ||
      email.trim().toLowerCase() !== (user?.email ?? "").toLowerCase() ||
      phoneNumber.trim() !== (user?.phone_number ?? "");

    if (!hasChanges) {
      if (Platform.OS === "web") {
        window.alert("You haven't changed any information.");
      } else {
        Alert.alert("No Changes", "You haven't changed any information.");
      }
      return;
    }

    setIsSaving(true);
    console.log("⏳ Starting to save...");

    try {
      const response = await userApi.updateProfile(
        {
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone_number: phoneNumber.trim() || null,
        },
        accessToken
      );

      if (response && response.success === false) {
        throw new Error(response.message || "Backend returned success: false");
      }

      const responseData = response.data || response;
      
      dispatch(
        updateUser({
          ...user,
          user_id: responseData.user_id ? Number(responseData.user_id) : user.user_id,
          full_name: responseData.full_name || fullName.trim(),
          email: responseData.email || email.trim().toLowerCase(),
          phone_number: responseData.phone_number || phoneNumber.trim() || null,
          account_status: responseData.account_status || user.account_status,
        })
      );

      console.log("🎉 Update successful!");
      if (Platform.OS === "web") {
        window.alert(response.message || "Your personal information was updated.");
      } else {
        Alert.alert("Success", response.message || "Your personal information was updated.");
      }
    } catch (error: any) {
      console.error("🚨 Save Failed Error Object:", error);

      let errorMessage = "Unable to update your information. Please try again.";
      
      if (error?.response?.data) {
        if (typeof error.response.data === "string") {
          errorMessage = error.response.data;
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.data.detail) {
          errorMessage = error.response.data.detail;
        } else {
          errorMessage = JSON.stringify(error.response.data);
        }
      } else if (error?.message) {
        errorMessage = error.message;
      }

      if (Platform.OS === "web") {
        window.alert(`Update failed: ${errorMessage}`);
      } else {
        Alert.alert(`Update failed (${error?.response?.status || "Network Error"})`, errorMessage);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.intro}>
            <View style={styles.iconCircle}>
              <Ionicons name="person-outline" size={30} color={COLORS.primary} />
            </View>
            <Text style={styles.heading}>Personal Information</Text>
            <Text style={styles.subtitle}>
              Update your account details. Your changes will be saved securely to your campus account.
            </Text>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.label}>Full Name</Text>
            <View style={[styles.inputContainer, errors.fullName ? styles.inputError : null]}>
              <Ionicons name="person-outline" size={19} color={COLORS.textSecondary} />
              <TextInput
                style={styles.input}
                value={fullName}
                onChangeText={(value) => {
                  setFullName(value);
                  setErrors((p) => ({ ...p, fullName: undefined }));
                }}
                placeholder="Enter your full name"
                placeholderTextColor="#9CA3AF"
                autoCapitalize="words"
                editable={!isSaving}
              />
            </View>
            {errors.fullName ? <Text style={styles.errorText}>{errors.fullName}</Text> : null}

            <Text style={styles.label}>Email Address</Text>
            <View style={[styles.inputContainer, errors.email ? styles.inputError : null]}>
              <Ionicons name="mail-outline" size={19} color={COLORS.textSecondary} />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  setErrors((p) => ({ ...p, email: undefined }));
                }}
                placeholder="Enter your email"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSaving}
              />
            </View>
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}

            <Text style={styles.label}>Phone Number</Text>
            <View style={[styles.inputContainer, errors.phoneNumber ? styles.inputError : null]}>
              <Ionicons name="call-outline" size={19} color={COLORS.textSecondary} />
              <TextInput
                style={styles.input}
                value={phoneNumber}
                onChangeText={(value) => {
                  setPhoneNumber(value);
                  setErrors((p) => ({ ...p, phoneNumber: undefined }));
                }}
                placeholder="Enter your phone number"
                placeholderTextColor="#9CA3AF"
                keyboardType="phone-pad"
                editable={!isSaving}
              />
            </View>
            {errors.phoneNumber ? <Text style={styles.errorText}>{errors.phoneNumber}</Text> : null}

            <Text style={styles.helperText}>Your phone number is optional.</Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.saveButton,
              isSaving && styles.disabledButton,
              pressed && styles.pressedButton,
            ]}
            onPress={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Ionicons name="save-outline" size={19} color={COLORS.white} />
            )}
            <Text style={styles.saveButtonText}>
              {isSaving ? "Saving Changes..." : "Save Changes"}
            </Text>
          </Pressable>

          <View style={styles.securityNote}>
            <Ionicons name="shield-checkmark-outline" size={18} color="#16A34A" />
            <Text style={styles.securityText}>
              Your personal information is protected by your account authentication.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 40 },
  intro: { alignItems: "center", marginBottom: 24 },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: "#EEF3FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  heading: { fontSize: 22, fontWeight: "800", color: COLORS.textPrimary, textAlign: "center" },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, textAlign: "center", lineHeight: 20, marginTop: 8 },
  formCard: { backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: "#E8ECF2", padding: 18 },
  label: { fontSize: 14, fontWeight: "700", color: COLORS.textPrimary, marginBottom: 9, marginTop: 15 },
  inputContainer: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    borderWidth: 1,
    borderColor: "#E1E6EF",
    borderRadius: 11,
    paddingHorizontal: 13,
    backgroundColor: "#FFFFFF",
  },
  inputError: { borderColor: "#DC2626" },
  input: { flex: 1, color: COLORS.textPrimary, fontSize: 14, paddingVertical: 12, outlineStyle: "none" } as any,
  errorText: { color: "#DC2626", fontSize: 12, marginTop: 6 },
  helperText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 10 },
  saveButton: {
    minHeight: 53,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  saveButtonText: { color: COLORS.white, fontSize: 15, fontWeight: "700" },
  disabledButton: { opacity: 0.55 },
  pressedButton: { opacity: 0.8 },
  securityNote: { flexDirection: "row", alignItems: "flex-start", gap: 9, marginTop: 20, paddingHorizontal: 4 },
  securityText: { flex: 1, color: COLORS.textSecondary, fontSize: 12, lineHeight: 18 },
});

export default PersonalInformationScreen;