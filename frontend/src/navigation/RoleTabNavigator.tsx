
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

import { COLORS } from "../theme/colors";
import { RoleStackParamList } from "../types/navigation.types";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator<RoleStackParamList>();

interface RoleTabNavigatorProps {
  role: string;
}

interface RoleTabsProps {
  role: string;
}

const RoleTabs: React.FC<RoleTabsProps> = ({ role }) => {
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

const RoleTabNavigator: React.FC<RoleTabNavigatorProps> = ({ role }) => {
  return (
    <Stack.Navigator
      initialRouteName="RoleTabs"
      screenOptions={{
        headerShown: false,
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
          headerStyle: {
            backgroundColor: COLORS.white,
          },
          headerTintColor: COLORS.primary,
          headerTitleStyle: {
            fontWeight: "700",
          },
          headerShadowVisible: false,
        }}
      />
    </Stack.Navigator>
  );
};

export default RoleTabNavigator;
