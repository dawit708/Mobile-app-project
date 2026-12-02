
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import AppCard from "../../components/common/AppCard";
import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";

const items = [
  {
    title: "Announcements",
    icon: "megaphone-outline" as const,
    description:
      "Stay informed about university news, official notices and important campus updates.",
  },
  {
    title: "University Events",
    icon: "calendar-outline" as const,
    description:
      "Discover academic events, university programs, workshops and campus activities.",
  },
  {
    title: "Student Clubs",
    icon: "people-outline" as const,
    description:
      "Explore student organizations, clubs, membership opportunities and activities.",
  },
  {
    title: "Campus Facilities",
    icon: "business-outline" as const,
    description:
      "Find information about university buildings, facilities and available campus services.",
  },
  {
    title: "Service Requests",
    icon: "construct-outline" as const,
    description:
      "Learn how to report campus problems, request assistance and track service progress.",
  },
  {
    title: "Emergency Contacts",
    icon: "call-outline" as const,
    description:
      "Find important university emergency contacts and essential support information.",
  },
  {
    title: "Notifications",
    icon: "notifications-outline" as const,
    description:
      "Stay updated with important announcements, service updates and university notifications.",
  },
  {
    title: "Student & Faculty",
    icon: "school-outline" as const,
    description:
      "Explore general information about university students, academic staff and campus life.",
  },
];

export default function ExploreScreen() {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Explore Injibara University</Text>

      <Text style={styles.subtitle}>
        Discover university information, academic activities,
        student services and everything about campus life.
      </Text>

      {items.map((item) => (
        <AppCard key={item.title} style={styles.card}>
          <Ionicons
            name={item.icon}
            size={29}
            color={COLORS.primary}
          />

          <Text style={styles.cardTitle}>
            {item.title}
          </Text>

          <Text style={styles.description}>
            {item.description}
          </Text>
        </AppCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    padding: SPACING.lg,
  },

  title: {
    fontSize: 25,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  subtitle: {
    color: COLORS.textSecondary,
    marginTop: 8,
    marginBottom: 20,
    fontSize: 14,
    lineHeight: 21,
  },

  card: {
    marginBottom: 14,
    gap: 10,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  description: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
