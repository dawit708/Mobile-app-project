
import React from "react";
import {
  createBottomTabNavigator,
} from "@react-navigation/bottom-tabs";
import {
  Pressable,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import DashboardScreen from "../screens/shared/DashboardScreen";
import ProfileScreen from "../screens/shared/ProfileScreen";

import { COLORS } from "../theme/colors";

const Tab = createBottomTabNavigator();

interface RoleTabNavigatorProps {
  role: string;
}

const RoleTabNavigator: React.FC<RoleTabNavigatorProps> = ({
  role,
}) => {
  return (
    <Tab.Navigator
      screenOptions={({ navigation }) => ({
        headerStyle: {
          backgroundColor: COLORS.primary,
        },

        headerTintColor: COLORS.white,

        headerTitleStyle: {
          fontWeight: "700",
        },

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
              color={COLORS.white}
            />

            <Text
              style={{
                color: COLORS.white,
                fontSize: 12,
                fontWeight: "600",
              }}
            >
              Public Home
            </Text>
          </Pressable>
        ),

        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.secondary,

        tabBarStyle: {
          height: 62,
          paddingBottom: 8,
          paddingTop: 5,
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

export default RoleTabNavigator;
