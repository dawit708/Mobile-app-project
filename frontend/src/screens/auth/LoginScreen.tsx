
import React, { useState } from "react";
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
import { useDispatch } from "react-redux";
import axios from "axios";

import authApi from "../../api/authApi";
import tokenService from "../../services/tokenService";

import { loginSuccess } from "../../store/slices/authSlice";
import { UserRole } from "../../types/auth.types";

import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";

export default function LoginScreen() {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<any>();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      // 1. Send login request to backend
      const response = await authApi.login({
        email: email.trim().toLowerCase(),
        password,
      });

      // 2. Validate backend response
      if (
        !response.success ||
        !response.accessToken ||
        !response.refreshToken ||
        !response.user
      ) {
        setError("The server returned an invalid login response.");
        return;
      }

      const role = response.user.role as UserRole;

      const roleRoutes: Record<UserRole, string> = {
        Student: "Student",
        Staff: "Staff",
        Admin: "Admin",
        Guest: "Guest",
      };

      if (!roleRoutes[role]) {
        setError("Your account has an unsupported role.");
        return;
      }

      // 3. Save tokens locally
      await tokenService.saveTokens(
        response.accessToken,
        response.refreshToken
      );

      // 4. IMPORTANT: Save user and tokens in Redux
      dispatch(
        loginSuccess({
          user: response.user,
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
        })
      );

      console.log("LOGIN SUCCESS - REDUX UPDATED", {
        hasUser: Boolean(response.user),
        hasAccessToken: Boolean(response.accessToken),
        role: response.user.role,
      });

      // 5. Navigate to the correct role dashboard
      const rootNavigation = navigation.getParent();

      if (!rootNavigation) {
        throw new Error("Root navigation was not found.");
      }

      rootNavigation.reset({
        index: 0,
        routes: [{ name: roleRoutes[role] }],
      });

    } catch (err) {
      console.error("LOGIN ERROR:", err);

      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Unable to connect to the server. Please check your connection."
        );
      } else if (err instanceof Error) {
        setError(err.message);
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
            <Ionicons
              name="school-outline"
              size={38}
              color="#FFFFFF"
            />
          </View>

          <Text style={styles.brand}>INJIBARA UNIVERSITY</Text>

          <Text style={styles.headerTitle}>
            Campus Life & Services
          </Text>

          <Text style={styles.headerSubtitle}>
            Sign in to access your university account
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.welcome}>Welcome Back</Text>

          <Text style={styles.description}>
            Sign in with your university account to continue.
          </Text>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons
                name="alert-circle-outline"
                size={19}
                color="#DC2626"
              />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Text style={styles.label}>Email Address</Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name="mail-outline"
              size={20}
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

          <Text style={styles.label}>Password</Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color={COLORS.textSecondary}
            />

            <TextInput
              style={styles.input}
              placeholder="Enter your password"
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
              accessibilityLabel={
                showPassword ? "Hide password" : "Show password"
              }
            >
              <Ionicons
                name={
                  showPassword
                    ? "eye-off-outline"
                    : "eye-outline"
                }
                size={21}
                color={COLORS.textSecondary}
              />
            </Pressable>
          </View>

          <Pressable
            style={[
              styles.loginButton,
              loading && styles.disabledButton,
            ]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.loginButtonText}>
                  Sign In
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={20}
                  color="#FFFFFF"
                />
              </>
            )}
          </Pressable>

          <View style={styles.registerRow}>
            <Text style={styles.registerText}>
              Don't have a student account?
            </Text>

            <Pressable
              onPress={() => navigation.navigate("Register")}
              disabled={loading}
            >
              <Text style={styles.registerLink}>
                {" "}Register
              </Text>
            </Pressable>
          </View>

          <View style={styles.securityNote}>
            <Ionicons
              name="shield-checkmark-outline"
              size={19}
              color={COLORS.primary}
            />

            <Text style={styles.securityText}>
              Secure access for students, staff, administrators
              and authorized guests.
            </Text>
          </View>

          <Text style={styles.footer}>
            Injibara University{"\n"}
            Campus Life & Services Application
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
    paddingTop: 55,
    paddingBottom: 45,
    paddingHorizontal: SPACING.lg,
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  logoContainer: {
    width: 75,
    height: 75,
    borderRadius: 23,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },
  brand: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 2,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "800",
    marginTop: 12,
    textAlign: "center",
  },
  headerSubtitle: {
    color: "#E1EAF7",
    fontSize: 13,
    marginTop: 9,
    textAlign: "center",
  },
  formContainer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: 30,
  },
  welcome: {
    fontSize: 27,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 8,
    marginBottom: 25,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 9,
    marginTop: 17,
  },
  inputContainer: {
    height: 55,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  input: {
    flex: 1,
    height: "100%",
    color: COLORS.textPrimary,
    fontSize: 14,
  },
  loginButton: {
    height: 55,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    marginTop: 27,
  },
  disabledButton: {
    opacity: 0.65,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: "#FEE2E2",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  errorText: {
    flex: 1,
    color: "#B91C1C",
    fontSize: 13,
    lineHeight: 19,
  },
  registerRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 23,
    flexWrap: "wrap",
  },
  registerText: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  registerLink: {
    color: COLORS.primary,
    fontWeight: "800",
    fontSize: 13,
  },
  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: 12,
    marginTop: 27,
  },
  securityText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 19,
  },
  footer: {
    textAlign: "center",
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 27,
  },
});
