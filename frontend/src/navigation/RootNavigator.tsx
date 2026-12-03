
// import React from "react";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";

// import PublicTabNavigator from "./PublicTabNavigator";
// import AuthNavigator from "./AuthNavigator";

// import StudentNavigator from "./StudentNavigator";
// import StaffNavigator from "./StaffNavigator";
// import AdminNavigator from "./AdminNavigator";
// import GuestNavigator from "./GuestNavigator";

// import PersonalInformationScreen from "../screens/shared/PersonalInformationScreen";

// import { RootStackParamList } from "../types/navigation.types";

// const Stack = createNativeStackNavigator<RootStackParamList>();

// export default function RootNavigator() {
//   return (
//     <Stack.Navigator
//       initialRouteName="PublicTabs"
//       screenOptions={{ headerShown: false }}
//     >
//       <Stack.Screen
//         name="PublicTabs"
//         component={PublicTabNavigator}
//       />

//       <Stack.Screen
//         name="Auth"
//         component={AuthNavigator}
//       />

//       <Stack.Screen
//         name="Student"
//         component={StudentNavigator}
//       />

//       <Stack.Screen
//         name="Staff"
//         component={StaffNavigator}
//       />

//       <Stack.Screen
//         name="Admin"
//         component={AdminNavigator}
//       />

//       <Stack.Screen
//         name="Guest"
//         component={GuestNavigator}
//       />

//       <Stack.Screen
//         name="PersonalInformation"
//         component={PersonalInformationScreen}
//         options={{
//           headerShown: true,
//           title: "Personal Information",
//           headerBackTitle: "Profile",
//           headerTintColor: "#1D4ED8",
//         }}
//       />
//     </Stack.Navigator>
//   );
// }

import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import PublicTabNavigator from "./PublicTabNavigator";
import AuthNavigator from "./AuthNavigator";
import StudentNavigator from "./StudentNavigator";
import StaffNavigator from "./StaffNavigator";
import AdminNavigator from "./AdminNavigator";
import GuestNavigator from "./GuestNavigator";

import PersonalInformationScreen from "../screens/shared/PersonalInformationScreen";
import { RootStackParamList } from "../types/navigation.types";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="PublicTabs"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="PublicTabs" component={PublicTabNavigator} />
      <Stack.Screen name="Auth" component={AuthNavigator} />
      <Stack.Screen name="Student" component={StudentNavigator} />
      <Stack.Screen name="Staff" component={StaffNavigator} />
      <Stack.Screen name="Admin" component={AdminNavigator} />
      <Stack.Screen name="Guest" component={GuestNavigator} />

      <Stack.Screen
        name="PersonalInformation"
        component={PersonalInformationScreen}
        options={{
          headerShown: true,
          title: "Personal Information",
          headerBackTitle: "Profile",
          headerTintColor: "#1D4ED8",
        }}
      />
    </Stack.Navigator>
  );
}