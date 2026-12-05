
import React from "react";

import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import HomeScreen from "../screens/public/HomeScreen";
import ExploreScreen from "../screens/public/ExploreScreen";
import ServicesScreen from "../screens/public/ServicesScreen";
import AccountScreen from "../screens/public/AccountScreen";

import { COLORS } from "../theme/colors";

const Tab = createBottomTabNavigator();

export default function PublicTabNavigator() {
  const insets = useSafeAreaInsets();

  const bottomSpace = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.secondary,

        tabBarStyle: {
          height: 58 + bottomSpace,
          paddingTop: 6,
          paddingBottom: bottomSpace,

          backgroundColor: COLORS.white,
          borderTopColor: COLORS.border,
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

        tabBarIcon: ({ color, size }) => {
          let iconName: React.ComponentProps<typeof Ionicons>["name"];

          switch (route.name) {
            case "Home":
              iconName = "home-outline";
              break;

            case "Explore":
              iconName = "compass-outline";
              break;

            case "Services":
              iconName = "grid-outline";
              break;

            default:
              iconName = "person-outline";
          }

          return (
            <Ionicons
              name={iconName}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
      />

      <Tab.Screen
        name="Explore"
        component={ExploreScreen}
      />

      <Tab.Screen
        name="Services"
        component={ServicesScreen}
      />

      <Tab.Screen
        name="Account"
        component={AccountScreen}
      />
    </Tab.Navigator>
  );
}
