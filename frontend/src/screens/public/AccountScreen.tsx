import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";

import AppButton from "../../components/common/AppButton";
import AppCard from "../../components/common/AppCard";

import { RootStackParamList } from "../../types/navigation.types";
import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function AccountScreen() {
  const navigation = useNavigation<NavigationProp>();

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Ionicons name="person-outline" size={45} color={COLORS.white} />
      </View>

      <Text style={styles.title}>Welcome to Campus Life</Text>

      <Text style={styles.subtitle}>
        Sign in to access your personalized university services
        and account features.
      </Text>

      <AppCard style={styles.card}>
        <Text style={styles.cardTitle}>University Account</Text>

        <Text style={styles.description}>
          Students, staff, administrators and authorized guests
          can access their respective services using their accounts.
        </Text>

        <AppButton
          title="Sign In"
          onPress={() => navigation.navigate("Auth")}
          style={styles.button}
        />
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    padding: SPACING.lg,
  },
  iconContainer: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 22,
  },
  title: {
    fontSize: 23,
    fontWeight: "700",
    color: COLORS.textPrimary,
    textAlign: "center",
  },
  subtitle: {
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    marginTop: 10,
  },
  card: {
    marginTop: 30,
    gap: 14,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  description: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 21,
  },
  button: {
    marginTop: 5,
  },
});