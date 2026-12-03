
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
  Image,
  Platform,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import * as ImagePicker from "expo-image-picker";

import { RootState, AppDispatch } from "../../store/store";
import { useTheme } from "../../context/ThemeContext";

import {
  logout as clearAuth,
  updateUser,
} from "../../store/slices/authSlice";

import authService from "../../services/authService";
import userApi from "../../api/userApi";

import ChangePasswordModal from "../../components/common/ChangePasswordModal";
import ThemePreferenceModal from "../../components/common/ThemePreferenceModal";

interface ProfileScreenProps {
  role: string;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ role }) => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();

  const user = useSelector((state: RootState) => state.auth.user);

  const accessToken = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  // DYNAMIC THEME
  const { colors } = useTheme();

  // DYNAMIC STYLES
  const styles = createStyles(colors);

  // LOCAL STATES
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isPhotoLoading, setIsPhotoLoading] = useState(false);

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showThemePreference, setShowThemePreference] = useState(false);

  // USER INFORMATION
  const displayName = user?.full_name || "Campus User";
  const displayRole = user?.role || role;
  const email = user?.email || "Email not available";

  const profileImageUrl = user?.profile_image_url || null;

  const initials = displayName
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  // SELECT AND UPLOAD PROFILE PHOTO
  const handleChoosePhoto = async () => {
    if (!accessToken || !user) {
      Alert.alert(
        "Authentication Required",
        "Please log in again before uploading your profile photo."
      );
      return;
    }

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow photo library access to select your profile picture."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const selectedAsset = result.assets[0];

      setIsPhotoLoading(true);

      const response = await userApi.uploadProfilePhoto(
        selectedAsset,
        accessToken
      );

      if (!response.success) {
        throw new Error(response.message || "Photo upload failed.");
      }

      dispatch(
        updateUser({
          ...user,
          profile_image_url: response.data.profile_image_url,
        })
      );

      Alert.alert(
        "Success",
        "Your profile photo was updated successfully."
      );
    } catch (error: any) {
      console.error("Profile photo upload error:", error);

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to upload your profile photo. Please try again.";

      Alert.alert("Upload Failed", message);
    } finally {
      setIsPhotoLoading(false);
    }
  };

  // REMOVE PROFILE PHOTO
  const performRemovePhoto = async () => {
    if (!accessToken || !user || isPhotoLoading) {
      Alert.alert(
        "Authentication Required",
        "Please log in again before removing your profile photo."
      );
      return;
    }

    try {
      setIsPhotoLoading(true);

      const response = await userApi.deleteProfilePhoto(accessToken);

      if (!response.success) {
        throw new Error(response.message || "Photo removal failed.");
      }

      dispatch(
        updateUser({
          ...user,
          profile_image_url: null,
        })
      );

      Alert.alert(
        "Success",
        "Your profile photo was removed successfully."
      );
    } catch (error: any) {
      console.error("Profile photo removal error:", error);

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to remove your profile photo.";

      Alert.alert("Removal Failed", message);
    } finally {
      setIsPhotoLoading(false);
    }
  };

  // REMOVE PHOTO - WEB AND MOBILE
  const handleRemovePhoto = () => {
    if (!profileImageUrl) {
      Alert.alert(
        "No Profile Photo",
        "You do not currently have a profile photo."
      );
      return;
    }

    if (Platform.OS === "web") {
      const confirmed =
        typeof window !== "undefined" &&
        window.confirm(
          "Are you sure you want to remove your profile photo?"
        );

      if (confirmed) {
        void performRemovePhoto();
      }

      return;
    }

    Alert.alert(
      "Remove Profile Photo",
      "Are you sure you want to remove your profile photo?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            void performRemovePhoto();
          },
        },
      ]
    );
  };

  // LOGOUT
  const performLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await authService.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      dispatch(clearAuth());
      setIsLoggingOut(false);
      navigation.navigate("Auth");
    }
  };

  const handleLogout = () => {
    if (Platform.OS === "web") {
      const confirmed =
        typeof window !== "undefined" &&
        window.confirm(
          "Are you sure you want to log out of your account?"
        );

      if (confirmed) {
        void performLogout();
      }

      return;
    }

    Alert.alert(
      "Logout",
      "Are you sure you want to log out of your account?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: performLogout,
        },
      ]
    );
  };

  // REUSABLE SETTINGS ITEM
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
        <Ionicons
          name={icon}
          size={21}
          color={colors.primary}
        />
      </View>

      <View style={styles.settingText}>
        <Text style={styles.settingTitle}>{title}</Text>

        <Text style={styles.settingDescription}>
          {description}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={19}
        color={colors.secondaryText}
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

        {/* PROFILE INFORMATION */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              {profileImageUrl ? (
                <Image
                  source={{ uri: profileImageUrl }}
                  style={styles.profileImage}
                  resizeMode="cover"
                />
              ) : (
                <Text style={styles.avatarText}>
                  {initials || "U"}
                </Text>
              )}
            </View>

            <Pressable
              style={styles.cameraButton}
              onPress={handleChoosePhoto}
              disabled={isPhotoLoading}
            >
              <Ionicons
                name="camera"
                size={18}
                color="#FFFFFF"
              />
            </Pressable>
          </View>

          <Text style={styles.name}>{displayName}</Text>

          <Text style={styles.email}>{email}</Text>

          {/* PHOTO ACTIONS */}
          <View style={styles.photoActions}>
            <Pressable
              style={[
                styles.changePhotoButton,
                isPhotoLoading && styles.disabledButton,
              ]}
              onPress={handleChoosePhoto}
              disabled={isPhotoLoading}
            >
              {isPhotoLoading ? (
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />
              ) : (
                <Ionicons
                  name="image-outline"
                  size={17}
                  color="#FFFFFF"
                />
              )}

              <Text style={styles.changePhotoText}>
                {isPhotoLoading ? "Please wait..." : "Change Photo"}
              </Text>
            </Pressable>

            {profileImageUrl && (
              <Pressable
                style={[
                  styles.removePhotoButton,
                  isPhotoLoading && styles.disabledButton,
                ]}
                onPress={handleRemovePhoto}
                disabled={isPhotoLoading}
              >
                <Ionicons
                  name="trash-outline"
                  size={17}
                  color={colors.danger}
                />

                <Text style={styles.removePhotoText}>
                  Remove
                </Text>
              </Pressable>
            )}
          </View>

          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>
              {displayRole}
            </Text>
          </View>

          <View style={styles.accountStatus}>
            <View style={styles.statusDot} />

            <Text style={styles.statusText}>
              {user?.account_status || "Account"}
            </Text>
          </View>
        </View>

        {/* ACCOUNT SETTINGS */}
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
            "Upload or update your profile picture",
            handleChoosePhoto
          )}

          <View style={styles.separator} />

          {renderSettingItem(
            "lock-closed-outline",
            "Change Password",
            "Update your account password",
            () => setShowChangePassword(true)
          )}
        </View>

        {/* PREFERENCES */}


{/* PREFERENCES */}
<Text style={styles.sectionTitle}>Preferences</Text>

<View style={styles.settingsCard}>
  {renderSettingItem(
    "color-palette-outline",
    "Theme Preference",
    "Choose light, dark or system appearance",
    () => setShowThemePreference(true)
  )}

  <View style={styles.separator} />

  {renderSettingItem(
    "notifications-outline",
    "Notifications",
    "Manage alerts and notification preferences",
    () => navigation.navigate("NotificationSettings")
  )}

  <View style={styles.separator} />

  {renderSettingItem(
    "location-outline",
    "Location Settings",
    "Manage location access and permissions",
    () => navigation.navigate("LocationSettings")
  )}

  <View style={styles.separator} />

  {renderSettingItem(
    "settings-outline",
    "General Settings",
    "Manage your application preferences",
    () => navigation.navigate("GeneralSettings")
  )}
</View>

{/* ABOUT */}
<Text style={styles.sectionTitle}>About</Text>

<View style={styles.settingsCard}>
  {renderSettingItem(
    "information-circle-outline",
    "About Campus App",
    "University Campus Life & Services",
    () => navigation.navigate("About")
  )}
</View>


        {/* LOGOUT */}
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
            <ActivityIndicator color={colors.danger} />
          ) : (
            <Ionicons
              name="log-out-outline"
              size={22}
              color={colors.danger}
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

      {/* CHANGE PASSWORD MODAL */}
      <ChangePasswordModal
        visible={showChangePassword}
        accessToken={accessToken}
        onClose={() => setShowChangePassword(false)}
      />

      {/* THEME PREFERENCE MODAL */}
      <ThemePreferenceModal
        visible={showThemePreference}
        onClose={() => setShowThemePreference(false)}
      />
    </SafeAreaView>
  );
};

// DYNAMIC STYLES
const createStyles = (
  colors: ReturnType<typeof useTheme>["colors"]
) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    scrollContent: {
      padding: 20,
      paddingBottom: 40,
    },

    headerTitle: {
      fontSize: 27,
      fontWeight: "800",
      color: colors.text,
    },

    headerSubtitle: {
      fontSize: 14,
      color: colors.secondaryText,
      marginTop: 6,
      marginBottom: 22,
    },

    profileCard: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 24,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },

    avatarContainer: {
      position: "relative",
    },

    avatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
    },

    profileImage: {
      width: "100%",
      height: "100%",
    },

    avatarText: {
      color: "#FFFFFF",
      fontSize: 30,
      fontWeight: "800",
    },

    cameraButton: {
      position: "absolute",
      right: 0,
      bottom: 0,
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.primary,
      borderWidth: 3,
      borderColor: colors.card,
      alignItems: "center",
      justifyContent: "center",
    },

    name: {
      fontSize: 21,
      fontWeight: "700",
      color: colors.text,
      marginTop: 15,
    },

    email: {
      fontSize: 14,
      color: colors.secondaryText,
      marginTop: 5,
    },

    photoActions: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
      marginTop: 15,
    },

    changePhotoButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      backgroundColor: colors.primary,
      paddingHorizontal: 15,
      paddingVertical: 10,
      borderRadius: 10,
      minWidth: 130,
      justifyContent: "center",
    },

    changePhotoText: {
      color: "#FFFFFF",
      fontSize: 12,
      fontWeight: "700",
    },

    removePhotoButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      backgroundColor: colors.input,
      paddingHorizontal: 13,
      paddingVertical: 10,
      borderRadius: 10,
    },

    removePhotoText: {
      color: colors.danger,
      fontSize: 12,
      fontWeight: "700",
    },

    roleBadge: {
      backgroundColor: colors.iconBackground,
      paddingHorizontal: 15,
      paddingVertical: 7,
      borderRadius: 20,
      marginTop: 13,
    },

    roleText: {
      color: colors.primary,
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
      backgroundColor: colors.success,
    },

    statusText: {
      color: colors.secondaryText,
      fontSize: 12,
    },

    sectionTitle: {
      fontSize: 17,
      fontWeight: "700",
      color: colors.text,
      marginTop: 25,
      marginBottom: 12,
    },

    settingsCard: {
      backgroundColor: colors.card,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: colors.border,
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
      backgroundColor: colors.iconBackground,
      alignItems: "center",
      justifyContent: "center",
    },

    settingText: {
      flex: 1,
    },

    settingTitle: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.text,
    },

    settingDescription: {
      fontSize: 12,
      color: colors.secondaryText,
      marginTop: 4,
      lineHeight: 18,
    },

    separator: {
      height: 1,
      backgroundColor: colors.border,
    },

    logoutButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      backgroundColor: colors.input,
      borderWidth: 1,
      borderColor: colors.border,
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
      color: colors.danger,
      fontSize: 15,
      fontWeight: "700",
    },

    footerText: {
      textAlign: "center",
      color: colors.secondaryText,
      fontSize: 11,
      marginTop: 22,
    },
  });

export default ProfileScreen;
