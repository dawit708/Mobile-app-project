
import React from "react";

import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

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

import { RoleStackParamList, RoleTabParamList } from "../types/navigation.types";
import { useTheme } from "../context/ThemeContext";

const Tab = createBottomTabNavigator<RoleTabParamList>();
const Stack = createNativeStackNavigator<RoleStackParamList>();

interface RoleTabNavigatorProps {
  role: string;
}

interface RoleTabsProps {
  role: string;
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
              navigation.getParent()?.navigate("PublicTabs" as never);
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

const RoleTabNavigator: React.FC<RoleTabNavigatorProps> = ({ role }) => {
  const { colors } = useTheme();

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
          headerShown: true,
          title: "Personal Information",
          headerBackTitle: "Profile",
          headerStyle: {
            backgroundColor: colors.card,
          },
          headerTintColor: colors.primary,
          headerTitleStyle: {
            fontWeight: "700",
            color: colors.text,
          },
          headerShadowVisible: false,
        }}
      />

      <Stack.Screen
        name="NotificationSettings"
        component={NotificationSettingsScreen}
        options={{
          headerShown: true,
          title: "Notifications",
          headerBackTitle: "Profile",
          headerStyle: {
            backgroundColor: colors.card,
          },
          headerTintColor: colors.primary,
          headerTitleStyle: {
            color: colors.text,
            fontWeight: "700",
          },
          headerShadowVisible: false,
        }}
      />

      <Stack.Screen
        name="LocationSettings"
        component={LocationSettingsScreen}
        options={{
          headerShown: true,
          title: "Location Settings",
          headerBackTitle: "Profile",
          headerStyle: {
            backgroundColor: colors.card,
          },
          headerTintColor: colors.primary,
          headerTitleStyle: {
            color: colors.text,
            fontWeight: "700",
          },
          headerShadowVisible: false,
        }}
      />

      <Stack.Screen
        name="GeneralSettings"
        component={GeneralSettingsScreen}
        options={{
          headerShown: true,
          title: "General Settings",
          headerBackTitle: "Profile",
          headerStyle: {
            backgroundColor: colors.card,
          },
          headerTintColor: colors.primary,
          headerTitleStyle: {
            color: colors.text,
            fontWeight: "700",
          },
          headerShadowVisible: false,
        }}
      />

      <Stack.Screen
        name="About"
        component={AboutScreen}
        options={{
          headerShown: true,
          title: "About Campus App",
          headerBackTitle: "Profile",
          headerStyle: {
            backgroundColor: colors.card,
          },
          headerTintColor: colors.primary,
          headerTitleStyle: {
            color: colors.text,
            fontWeight: "700",
          },
          headerShadowVisible: false,
        }}
      />
    </Stack.Navigator>
  );
};

export default RoleTabNavigator;
