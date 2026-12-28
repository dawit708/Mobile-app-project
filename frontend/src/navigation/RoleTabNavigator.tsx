
import React from "react";

import {
  createBottomTabNavigator,
} from "@react-navigation/bottom-tabs";

import {
  createNativeStackNavigator,
} from "@react-navigation/native-stack";

import {
  Pressable,
  Text,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import DashboardScreen from "../screens/shared/DashboardScreen";
import ProfileScreen from "../screens/shared/ProfileScreen";
import CampusMapScreen from "../screens/shared/CampusMapScreen";

import PersonalInformationScreen from "../screens/shared/PersonalInformationScreen";
import NotificationSettingsScreen from "../screens/shared/NotificationSettingsScreen";
import LocationSettingsScreen from "../screens/shared/LocationSettingsScreen";
import GeneralSettingsScreen from "../screens/shared/GeneralSettingsScreen";
import AboutScreen from "../screens/shared/AboutScreen";

import AnnouncementsScreen from "../screens/student/AnnouncementsScreen";
import AnnouncementDetailsScreen from "../screens/student/AnnouncementDetailsScreen";
import EventsScreen from "../screens/student/EventsScreen";
import EventDetailsScreen from "../screens/student/EventDetailsScreen";
import ClubsScreen from "../screens/student/ClubsScreen";
import CampusFacilitiesScreen from "../screens/student/CampusFacilitiesScreen";
import MyServiceRequestsScreen from "../screens/student/MyServiceRequestsScreen";
import CreateServiceRequestScreen from "../screens/student/CreateServiceRequestScreen";
import EmergencyContactScreen from "../screens/student/EmergencyContactScreen";
import NotificationsScreen from "../screens/student/NotificationsScreen";
import StudentFeedbackScreen from "../screens/student/StudentFeedbackScreen";
import StudentSendNotificationScreen from "../screens/student/StudentSendNotificationScreen";

import AdminDashboardScreen from "../screens/admin/AdminDashboardScreen";
import AnnouncementManagementScreen from "../screens/admin/AnnouncementManagementScreen";
import EventManagementScreen from "../screens/admin/EventManagementScreen";
import ClubManagementScreen from "../screens/admin/ClubManagementScreen";
import AdminFacilitiesScreen from "../screens/admin/AdminFacilitiesScreen";
import ServiceRequestManagementScreen from "../screens/admin/ServiceRequestManagementScreen";
import AdminFeedbackScreen from "../screens/admin/AdminFeedbackScreen";
import AdminEmergencyContactsScreen from "../screens/admin/AdminEmergencyContactsScreen";
import AdminNotificationsScreen from "../screens/admin/AdminNotificationsScreen";
import AdminManagementScreen from "../screens/admin/AdminManagementScreen";

import StaffDashboardScreen from "../screens/staff/StaffDashboardScreen";
import AssignedServiceRequestsScreen from "../screens/staff/AssignedServiceRequestsScreen";
import StaffClubsScreen from "../screens/staff/StaffClubsScreen";
import {
  RoleStackParamList,
  RoleTabParamList,
} from "../types/navigation.types";

import type { UserRole } from "../types/auth.types";

import { useTheme } from "../context/ThemeContext";

// NAVIGATION OBJECTS
const Tab = createBottomTabNavigator<RoleTabParamList>();
const Stack = createNativeStackNavigator<RoleStackParamList>();

// COMPONENT PROPS
interface RoleTabNavigatorProps {
  role: UserRole;
}

interface RoleTabsProps {
  role: UserRole;
}

// =====================================================
// ROLE BOTTOM TAB NAVIGATOR
// =====================================================

const RoleTabs: React.FC<RoleTabsProps> = ({ role }) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const bottomSpace = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={({ navigation }) => ({
        headerStyle: {
          backgroundColor: colors.card,
        },

        headerTintColor: colors.text,

        headerTitleStyle: {
          fontWeight: "700",
        },

        headerShadowVisible: false,

        // PUBLIC HOME BUTTON
        headerRight: () => (
          <Pressable
            onPress={() => {
              navigation
                .getParent()
                ?.getParent()
                ?.navigate("PublicTabs" as never);
            }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginRight: 12,
              gap: 5,
            }}
          >
            <Ionicons
              name="home-outline"
              size={19}
              color={colors.primary}
            />

            <Text
              style={{
                color: colors.primary,
                fontSize: 12,
                fontWeight: "600",
              }}
            >
              Public Home
            </Text>
          </Pressable>
        ),

        // TAB COLORS
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.secondaryText,

        // TAB BAR STYLE
        tabBarStyle: {
          height: 58 + bottomSpace,
          paddingBottom: bottomSpace,
          paddingTop: 6,

          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,

          elevation: 8,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: 2,
        },

        tabBarIconStyle: {
          marginTop: 1,
        },

        tabBarHideOnKeyboard: true,

        sceneStyle: {
          backgroundColor: colors.background,
        },
      })}
    >
      {/* =========================================
          HOME / ROLE DASHBOARD
      ========================================= */}

      <Tab.Screen
        name="Home"
        options={{
          title: `${role} Dashboard`,
          tabBarLabel: "Dashboard",

          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="grid-outline"
              color={color}
              size={size}
            />
          ),
        }}
      >
        {() => {
          switch (role) {
            case "Admin":
              return <AdminDashboardScreen />;

            case "Staff":
              return <StaffDashboardScreen />;

            case "Student":
              return <DashboardScreen role="Student" />;

            case "Guest":
            default:
              return <DashboardScreen role="Guest" />;
          }
        }}
      </Tab.Screen>

      {/* =========================================
          PROFILE
      ========================================= */}

      <Tab.Screen
        name="Profile"
        options={{
          title: "My Profile",
          tabBarLabel: "Profile",

          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="person-outline"
              color={color}
              size={size}
            />
          ),
        }}
      >
        {() => <ProfileScreen role={role} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

// =====================================================
// MAIN ROLE STACK NAVIGATOR
// =====================================================

const RoleTabNavigator: React.FC<RoleTabNavigatorProps> = ({
  role,
}) => {
  const { colors } = useTheme();

  // COMMON HEADER OPTIONS
  const screenOptions = {
    headerShown: true,

    headerStyle: {
      backgroundColor: colors.card,
    },

    headerTintColor: colors.primary,

    headerTitleStyle: {
      fontWeight: "700" as const,
      color: colors.text,
    },

    headerShadowVisible: false,
  };

  return (
    <Stack.Navigator
      initialRouteName="RoleTabs"
      screenOptions={{
        headerShown: false,

        contentStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      {/* =========================================
          MAIN ROLE TABS
      ========================================= */}

      <Stack.Screen name="RoleTabs">
        {() => <RoleTabs role={role} />}
      </Stack.Screen>

      {/* =========================================
          SHARED CAMPUS SCREENS
      ========================================= */}

      <Stack.Screen
        name="CampusMap"
        component={CampusMapScreen}
        options={{
          ...screenOptions,
          title: "Injibara University Campus Map",
          headerBackTitle: "Dashboard",
        }}
      />
<Stack.Screen
  name="StaffClubs"
  component={StaffClubsScreen}
  options={{
    ...screenOptions,
    title: "University Clubs",
    headerBackTitle: "Dashboard",
  }}
/>
      <Stack.Screen
        name="Announcements"
        options={{
          ...screenOptions,

          title:
            role === "Admin"
              ? "Announcement Management"
              : "Announcements",

          headerBackTitle: "Dashboard",
        }}
      >
        {(props) =>
          role === "Admin" ? (
            <AnnouncementManagementScreen />
          ) : (
            <AnnouncementsScreen
              navigation={props.navigation as any}
              route={props.route as any}
            />
          )
        }
      </Stack.Screen>

      <Stack.Screen
        name="AnnouncementDetails"
        component={AnnouncementDetailsScreen}
        options={{
          ...screenOptions,
          title: "Announcement Details",
          headerBackTitle: "Announcements",
        }}
      />

      <Stack.Screen
        name="Events"
        component={EventsScreen}
        options={{
          ...screenOptions,
          title: "University Events",
          headerBackTitle: "Dashboard",
        }}
      />

      <Stack.Screen
        name="EventDetails"
        component={EventDetailsScreen}
        options={{
          ...screenOptions,
          title: "Event Details",
          headerBackTitle: "Events",
        }}
      />

      <Stack.Screen
        name="Clubs"
        component={ClubsScreen}
        options={{
          ...screenOptions,
          title: "Student Clubs",
          headerBackTitle: "Dashboard",
        }}
      />

      <Stack.Screen
        name="CampusFacilities"
        component={CampusFacilitiesScreen}
        options={{
          ...screenOptions,
          title: "Campus Facilities",
          headerBackTitle: "Dashboard",
        }}
      />

      <Stack.Screen
        name="EmergencyContacts"
        component={EmergencyContactScreen}
        options={{
          ...screenOptions,
          title: "Emergency Contacts",
          headerBackTitle: "Dashboard",
        }}
      />

      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          ...screenOptions,
          title: "My Notifications",
          headerBackTitle: "Dashboard",
        }}
      />

      {/* =========================================
          PROFILE SETTINGS
      ========================================= */}

      <Stack.Screen
        name="PersonalInformation"
        component={PersonalInformationScreen}
        options={{
          ...screenOptions,
          title: "Personal Information",
          headerBackTitle: "Profile",
        }}
      />

      <Stack.Screen
        name="NotificationSettings"
        component={NotificationSettingsScreen}
        options={{
          ...screenOptions,
          title: "Notifications",
          headerBackTitle: "Profile",
        }}
      />

      <Stack.Screen
        name="LocationSettings"
        component={LocationSettingsScreen}
        options={{
          ...screenOptions,
          title: "Location Settings",
          headerBackTitle: "Profile",
        }}
      />

      <Stack.Screen
        name="GeneralSettings"
        component={GeneralSettingsScreen}
        options={{
          ...screenOptions,
          title: "General Settings",
          headerBackTitle: "Profile",
        }}
      />

      <Stack.Screen
        name="About"
        component={AboutScreen}
        options={{
          ...screenOptions,
          title: "About Campus App",
          headerBackTitle: "Profile",
        }}
      />

      {/* =========================================
          STUDENT SCREENS
      ========================================= */}

      {role === "Student" && (
        <>
          <Stack.Screen
            name="MyServiceRequests"
            component={MyServiceRequestsScreen}
            options={{
              ...screenOptions,
              title: "My Service Requests",
              headerBackTitle: "Dashboard",
            }}
          />

          <Stack.Screen
            name="CreateServiceRequest"
            component={CreateServiceRequestScreen}
            options={{
              ...screenOptions,
              title: "Create Service Request",
              headerBackTitle: "My Requests",
            }}
          />

          <Stack.Screen
            name="StudentFeedback"
            component={StudentFeedbackScreen}
            options={{
              ...screenOptions,
              title: "Student Feedback",
              headerBackTitle: "Dashboard",
            }}
          />

          <Stack.Screen
            name="StudentSendNotification"
            component={StudentSendNotificationScreen}
            options={{
              ...screenOptions,
              title: "Contact Administration",
              headerBackTitle: "Dashboard",
            }}
          />
        </>
      )}

      {/* =========================================
          STAFF SCREENS
      ========================================= */}

      {role === "Staff" && (
        <Stack.Screen
          name="AssignedServiceRequests"
          component={AssignedServiceRequestsScreen}
          options={{
            ...screenOptions,
            title: "Assigned Service Requests",
            headerBackTitle: "Dashboard",
          }}
        />
      )}

      {/* =========================================
          ADMIN SCREENS
      ========================================= */}

      {role === "Admin" && (
        <>
          <Stack.Screen
            name="AdminManagement"
            component={AdminManagementScreen}
            options={{
              ...screenOptions,
              title: "Staff Management",
              headerBackTitle: "Dashboard",
            }}
          />

          <Stack.Screen
            name="AdminFeedback"
            component={AdminFeedbackScreen}
            options={{
              ...screenOptions,
              title: "Feedback Management",
              headerBackTitle: "Dashboard",
            }}
          />

          <Stack.Screen
            name="AdminNotifications"
            component={AdminNotificationsScreen}
            options={{
              ...screenOptions,
              title: "Notification Management",
              headerBackTitle: "Dashboard",
            }}
          />

          <Stack.Screen
            name="AdminEmergencyContacts"
            component={AdminEmergencyContactsScreen}
            options={{
              ...screenOptions,
              title: "Emergency Contact Management",
              headerBackTitle: "Dashboard",
            }}
          />

          <Stack.Screen
            name="EventManagement"
            component={EventManagementScreen}
            options={{
              ...screenOptions,
              title: "Event Management",
              headerBackTitle: "Dashboard",
            }}
          />

          <Stack.Screen
            name="ClubManagement"
            component={ClubManagementScreen}
            options={{
              ...screenOptions,
              title: "Club Management",
              headerBackTitle: "Dashboard",
            }}
          />

          <Stack.Screen
            name="AdminFacilities"
            component={AdminFacilitiesScreen}
            options={{
              ...screenOptions,
              title: "Facilities Management",
              headerBackTitle: "Dashboard",
            }}
          />

          <Stack.Screen
            name="AdminServiceRequests"
            component={ServiceRequestManagementScreen}
            options={{
              ...screenOptions,
              title: "Service Request Management",
              headerBackTitle: "Dashboard",
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

export default RoleTabNavigator;
