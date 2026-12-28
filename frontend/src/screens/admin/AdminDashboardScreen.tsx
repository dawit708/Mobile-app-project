
import React from "react";

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { useNavigation } from "@react-navigation/native";

import type {
  NativeStackNavigationProp,
} from "@react-navigation/native-stack";

import { useSelector } from "react-redux";

import { useTheme } from "../../context/ThemeContext";

import type { RootState } from "../../store/store";

import type {
  RoleStackParamList,
} from "../../types/navigation.types";

// NAVIGATION TYPE
type NavigationProp =
  NativeStackNavigationProp<RoleStackParamList>;

// MODULE TYPE
interface ModuleItem {
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  route: keyof RoleStackParamList;
}

// ADMIN DASHBOARD
const AdminDashboardScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();

  const { colors } = useTheme();

  const user = useSelector(
    (state: RootState) => state.auth.user
  );

  // GO BACK
  const handleGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  // ADMIN MANAGEMENT MODULES
  const modules: ModuleItem[] = [
    {
      title: "Announcements",
      description: "Manage university announcements",
      icon: "megaphone-outline",
      color: "#2563EB",
      route: "Announcements",
    },

    {
      title: "Events",
      description: "Manage campus events",
      icon: "calendar-outline",
      color: "#16A34A",
      route: "EventManagement",
    },

    {
      title: "Clubs",
      description: "Manage student clubs and memberships",
      icon: "people-outline",
      color: "#9333EA",
      route: "ClubManagement",
    },

    {
      title: "Facilities",
      description: "Manage campus facilities",
      icon: "business-outline",
      color: "#D97706",
      route: "AdminFacilities",
    },

    {
      title: "Service Requests",
      description: "Review and manage submitted service requests",
      icon: "clipboard-outline",
      color: "#0891B2",
      route: "AdminServiceRequests",
    },

    {
      title: "Feedback",
      description: "Review student feedback and respond to submissions",
      icon: "chatbubbles-outline",
      color: "#DB2777",
      route: "AdminFeedback",
    },

    {
      title: "Emergency Contacts",
      description: "Add, edit, and manage campus emergency contacts",
      icon: "call-outline",
      color: "#DC2626",
      route: "AdminEmergencyContacts",
    },

    {
      title: "Notifications",
      description: "Send notifications to students, staff, admins, and all users",
      icon: "notifications-outline",
      color: "#7C3AED",
      route: "AdminNotifications",
    },

    // NEW STAFF MANAGEMENT MODULE
    {
      title: "Staff Management",
      description: "Add new Staff members and manage Staff accounts",
      icon: "people-circle-outline",
      color: "#0D9488",
      route: "AdminManagement",
    },
  ];

  const styles = createStyles(colors);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >

      {/* =====================================
          WELCOME SECTION
      ===================================== */}

      <View style={styles.welcomeCard}>

        <Pressable
          onPress={handleGoBack}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.backButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons
            name="arrow-back"
            size={23}
            color="#FFFFFF"
          />
        </Pressable>

        <View style={styles.welcomeText}>

          <Text style={styles.welcomeLabel}>
            ADMINISTRATION PANEL
          </Text>

          <Text style={styles.welcomeTitle}>
            Welcome back,
          </Text>

          <Text style={styles.adminName}>
            {user?.full_name || "Administrator"}
          </Text>

          <Text style={styles.welcomeDescription}>
            Manage university campus activities and services
            from one place.
          </Text>

        </View>

        <View style={styles.adminIcon}>
          <Ionicons
            name="shield-checkmark"
            size={38}
            color="#FFFFFF"
          />
        </View>

      </View>

      {/* =====================================
          ADMIN INFORMATION
      ===================================== */}

      <View style={styles.sectionHeader}>

        <Text style={styles.sectionTitle}>
          Administration
        </Text>

      </View>

      <View style={styles.infoCard}>

        <View style={styles.infoIcon}>
          <Ionicons
            name="person-circle-outline"
            size={27}
            color={colors.primary}
          />
        </View>

        <View style={styles.infoText}>

          <Text style={styles.infoTitle}>
            {user?.full_name || "Administrator"}
          </Text>

          <Text style={styles.infoDescription}>
            {user?.email || "Admin account"}
          </Text>

          <Text style={styles.roleLabel}>
            UNIVERSITY ADMIN
          </Text>

        </View>

      </View>

      {/* =====================================
          MANAGEMENT MODULES
      ===================================== */}

      <View style={styles.sectionHeader}>

        <Text style={styles.sectionTitle}>
          Management Modules
        </Text>

        <Text style={styles.sectionSubtitle}>
          Select a module to continue
        </Text>

      </View>

      <View style={styles.moduleGrid}>

        {modules.map((item) => (

          <Pressable
            key={item.title}
            style={({ pressed }) => [
              styles.moduleCard,
              pressed && styles.pressedCard,
            ]}
            onPress={() => {
              navigation.navigate(item.route as never);
            }}
            accessibilityRole="button"
            accessibilityLabel={`Open ${item.title}`}
          >

            {/* MODULE ICON */}

            <View
              style={[
                styles.moduleIcon,
                {
                  backgroundColor: `${item.color}18`,
                },
              ]}
            >

              <Ionicons
                name={item.icon}
                size={25}
                color={item.color}
              />

            </View>

            {/* MODULE TITLE */}

            <Text style={styles.moduleTitle}>
              {item.title}
            </Text>

            {/* MODULE DESCRIPTION */}

            <Text style={styles.moduleDescription}>
              {item.description}
            </Text>

            {/* MODULE FOOTER */}

            <View style={styles.moduleFooter}>

              <Text style={styles.openText}>
                Open module
              </Text>

              <Ionicons
                name="arrow-forward"
                size={16}
                color={colors.primary}
              />

            </View>

          </Pressable>

        ))}

      </View>

      {/* =====================================
          FOOTER
      ===================================== */}

      <View style={styles.footer}>

        <Ionicons
          name="school-outline"
          size={20}
          color={colors.secondaryText}
        />

        <Text style={styles.footerText}>
          Injibara University Campus Life & Services
        </Text>

      </View>

    </ScrollView>
  );
};

export default AdminDashboardScreen;

// =============================================
// STYLES
// =============================================

const createStyles = (colors: any) =>
  StyleSheet.create({

    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    content: {
      padding: 16,
      paddingBottom: 30,
    },

    // WELCOME CARD
    welcomeCard: {
      backgroundColor: "#123B70",
      borderRadius: 18,
      padding: 20,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 22,
    },

    backButton: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: "#FFFFFF25",
      justifyContent: "center",
      alignItems: "center",
      marginRight: 10,
    },

    backButtonPressed: {
      opacity: 0.65,
      transform: [{ scale: 0.92 }],
    },

    welcomeText: {
      flex: 1,
      paddingRight: 10,
    },

    welcomeLabel: {
      color: "#BFDBFE",
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 1.2,
      marginBottom: 10,
    },

    welcomeTitle: {
      color: "#FFFFFF",
      fontSize: 20,
      fontWeight: "600",
    },

    adminName: {
      color: "#FFFFFF",
      fontSize: 23,
      fontWeight: "800",
      marginTop: 3,
    },

    welcomeDescription: {
      color: "#DBEAFE",
      fontSize: 12,
      lineHeight: 19,
      marginTop: 10,
    },

    adminIcon: {
      width: 65,
      height: 65,
      borderRadius: 20,
      backgroundColor: "#FFFFFF25",
      justifyContent: "center",
      alignItems: "center",
    },

    // SECTION HEADERS
    sectionHeader: {
      marginBottom: 13,
      marginTop: 8,
    },

    sectionTitle: {
      color: colors.text,
      fontSize: 18,
      fontWeight: "800",
    },

    sectionSubtitle: {
      color: colors.secondaryText,
      fontSize: 12,
      marginTop: 4,
    },

    // ADMIN INFORMATION
    infoCard: {
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 15,
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 22,
    },

    infoIcon: {
      width: 50,
      height: 50,
      borderRadius: 14,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 13,
    },

    infoText: {
      flex: 1,
    },

    infoTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "700",
    },

    infoDescription: {
      color: colors.secondaryText,
      fontSize: 12,
      marginTop: 4,
    },

    roleLabel: {
      color: colors.primary,
      fontSize: 10,
      fontWeight: "800",
      marginTop: 7,
    },

    // MODULE GRID
    moduleGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
    },

    moduleCard: {
      width: "48.5%",
      backgroundColor: colors.card,
      borderRadius: 15,
      padding: 13,
      marginBottom: 13,
      borderWidth: 1,
      borderColor: colors.border,
      minHeight: 175,
    },

    pressedCard: {
      opacity: 0.75,
      transform: [{ scale: 0.98 }],
    },

    moduleIcon: {
      width: 45,
      height: 45,
      borderRadius: 13,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 12,
    },

    moduleTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "800",
    },

    moduleDescription: {
      color: colors.secondaryText,
      fontSize: 11,
      lineHeight: 16,
      marginTop: 5,
      flex: 1,
    },

    moduleFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 12,
    },

    openText: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: "700",
    },

    // FOOTER
    footer: {
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      marginTop: 15,
      gap: 8,
    },

    footerText: {
      color: colors.secondaryText,
      fontSize: 11,
      textAlign: "center",
    },

  });
