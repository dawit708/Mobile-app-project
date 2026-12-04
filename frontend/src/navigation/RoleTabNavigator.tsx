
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

import DashboardScreen from "../screens/shared/DashboardScreen";
import ProfileScreen from "../screens/shared/ProfileScreen";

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

import {
  RoleStackParamList,
  RoleTabParamList,
} from "../types/navigation.types";

import type { UserRole } from "../types/auth.types";

import { useTheme } from "../context/ThemeContext";

const Tab = createBottomTabNavigator<RoleTabParamList>();
const Stack = createNativeStackNavigator<RoleStackParamList>();

interface RoleTabNavigatorProps {
  role: UserRole;
}

interface RoleTabsProps {
  role: UserRole;
}

const RoleTabs: React.FC<RoleTabsProps> = ({ role }) => {
  const { colors } = useTheme();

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

        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.secondaryText,

        tabBarStyle: {
          height: 62,
          paddingBottom: 8,
          paddingTop: 5,
          backgroundColor: colors.card,
          borderTopColor: colors.border,
        },

        sceneStyle: {
          backgroundColor: colors.background,
        },
      })}
    >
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
        {() => <DashboardScreen role={role} />}
      </Tab.Screen>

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

const RoleTabNavigator: React.FC<RoleTabNavigatorProps> = ({
  role,
}) => {
  const { colors } = useTheme();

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
      <Stack.Screen name="RoleTabs">
        {() => <RoleTabs role={role} />}
      </Stack.Screen>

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

      <Stack.Screen
        name="Announcements"
        component={AnnouncementsScreen}
        options={{
          ...screenOptions,
          title: "Announcements",
          headerBackTitle: "Dashboard",
        }}
      />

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

      {/* Clubs screen - registered only once */}
      <Stack.Screen
        name="Clubs"
        component={ClubsScreen}
        options={{
          ...screenOptions,
          title: "Student Clubs",
          headerBackTitle: "Dashboard",
        }}
      />
    </Stack.Navigator>
  );
};

export default RoleTabNavigator;
