
import React from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";

interface ProfileScreenProps {
  role: string;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ role }) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>My Profile</Text>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {role.charAt(0)}
          </Text>
        </View>

        <Text style={styles.name}>Demo User</Text>
        <Text style={styles.role}>{role}</Text>

        <Text style={styles.note}>
          Your account information will appear here
          after backend authentication is integrated.
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    alignItems: "center",
    padding: SPACING.xl,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: SPACING.xl,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 36,
    fontWeight: "700",
  },
  name: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  role: {
    color: COLORS.primaryLight,
    marginTop: SPACING.xs,
  },
  note: {
    textAlign: "center",
    color: COLORS.textSecondary,
    marginTop: SPACING.lg,
    lineHeight: 22,
  },
});

export default ProfileScreen;
