
import React, { useState } from "react";
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";

import { COLORS } from "../../theme/colors";
import { RootState, AppDispatch } from "../../store/store";
import { logout as clearAuth } from "../../store/slices/authSlice";
import authService from "../../services/authService";

interface ProfileScreenProps {
  role: string;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ role }) => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();

  const user = useSelector((state: RootState) => state.auth.user);

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const displayName = user?.full_name || "Campus User";
  const displayRole = user?.role || role;
  const email = user?.email || "Email not available";

  const initials = displayName
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to log out of your account?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: performLogout,
        },
      ]
    );
  };

  const performLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await authService.logout();
    } finally {
      dispatch(clearAuth());
      setIsLoggingOut(false);
      navigation.navigate("Auth");
    }
  };

  const renderSettingItem = (
    icon: keyof typeof Ionicons.glyphMap,
    title: string,
    description: string,
    onPress?: () => void
  ) => (
    <Pressable
      style={({ pressed }) => [
        styles.settingItem,
        pressed && styles.settingPressed,
      ]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingIcon}>
        <Ionicons name={icon} size={21} color={COLORS.primary} />
      </View>

      <View style={styles.settingText}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={19}
        color="#A0A7B4"
      />
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.headerTitle}>My Profile</Text>
        <Text style={styles.headerSubtitle}>
          Manage your account and application preferences.
        </Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials || "U"}</Text>
          </View>

          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.email}>{email}</Text>

          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{displayRole}</Text>
          </View>

          <View style={styles.accountStatus}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>
              {user?.account_status || "Account"}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Account</Text>

        <View style={styles.settingsCard}>
          {renderSettingItem(
            "person-outline",
            "Personal Information",
            "Manage your name, email and phone number",
            () => navigation.navigate("PersonalInformation")
          )}

          <View style={styles.separator} />

          {renderSettingItem(
            "camera-outline",
            "Profile Photo",
            "Upload or update your profile picture"
          )}

          <View style={styles.separator} />

          {renderSettingItem(
            "lock-closed-outline",
            "Change Password",
            "Update your account password"
          )}
        </View>

        <Text style={styles.sectionTitle}>Preferences</Text>

        <View style={styles.settingsCard}>
          {renderSettingItem(
            "color-palette-outline",
            "Theme Preference",
            "Choose light, dark or system appearance"
          )}

          <View style={styles.separator} />

          {renderSettingItem(
            "notifications-outline",
            "Notifications",
            "Manage alerts and notification preferences"
          )}

          <View style={styles.separator} />

          {renderSettingItem(
            "location-outline",
            "Location Settings",
            "Manage location access and permissions"
          )}

          <View style={styles.separator} />

          {renderSettingItem(
            "settings-outline",
            "General Settings",
            "Manage your application preferences"
          )}
        </View>

        <Text style={styles.sectionTitle}>About</Text>

        <View style={styles.settingsCard}>
          {renderSettingItem(
            "information-circle-outline",
            "About Campus App",
            "University Campus Life & Services"
          )}
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.logoutPressed,
            isLoggingOut && styles.disabledButton,
          ]}
          onPress={handleLogout}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? (
            <ActivityIndicator color="#DC2626" />
          ) : (
            <Ionicons
              name="log-out-outline"
              size={22}
              color="#DC2626"
            />
          )}

          <Text style={styles.logoutText}>
            {isLoggingOut ? "Logging out..." : "Logout"}
          </Text>
        </Pressable>

        <Text style={styles.footerText}>
          University Campus Life & Services App
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  headerTitle: {
    fontSize: 27,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 6,
    marginBottom: 22,
  },
  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8ECF2",
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: "800",
  },
  name: {
    fontSize: 21,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginTop: 15,
  },
  email: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 5,
  },
  roleBadge: {
    backgroundColor: "#EAF1FF",
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 13,
  },
  roleText: {
    color: COLORS.primary,
    fontWeight: "700",
    fontSize: 12,
  },
  accountStatus: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    gap: 7,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#16A34A",
  },
  statusText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginTop: 25,
    marginBottom: 12,
  },
  settingsCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E8ECF2",
    paddingHorizontal: 15,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 17,
    gap: 13,
  },
  settingPressed: {
    opacity: 0.6,
  },
  settingIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#EEF3FF",
    alignItems: "center",
    justifyContent: "center",
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  settingDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  separator: {
    height: 1,
    backgroundColor: "#EDF0F4",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#FFF1F1",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 14,
    padding: 16,
    marginTop: 28,
  },
  logoutPressed: {
    opacity: 0.7,
  },
  disabledButton: {
    opacity: 0.6,
  },
  logoutText: {
    color: "#DC2626",
    fontSize: 15,
    fontWeight: "700",
  },
  footerText: {
    textAlign: "center",
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 22,
  },
});

export default ProfileScreen;
