
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import AppCard from "../../components/common/AppCard";
import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";

const studentServices = [
  {
    title: "Meal Services",
    description: "Information about student meal services.",
    icon: "restaurant-outline" as const,
  },
  {
    title: "Dormitory Services",
    description: "Information about student accommodation.",
    icon: "bed-outline" as const,
  },
  {
    title: "Clinic Services",
    description: "Information about university clinic services.",
    icon: "medkit-outline" as const,
  },
  {
    title: "Guidance and Counselling",
    description: "Student guidance and counselling support.",
    icon: "chatbubbles-outline" as const,
  },
  {
    title: "Sport and Recreation",
    description: "Student sports and recreational activities.",
    icon: "football-outline" as const,
  },
];

const appServices = [
  {
    title: "Campus Facilities Directory",
    description: "Explore campus facilities and their information.",
    icon: "business-outline" as const,
  },
  {
    title: "Service Requests",
    description: "Submit and track campus service requests.",
    icon: "construct-outline" as const,
  },
  {
    title: "Emergency Contacts",
    description: "Find important university emergency contacts.",
    icon: "call-outline" as const,
  },
];

export default function ServicesScreen() {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>Campus Services</Text>

      <Text style={styles.subtitle}>
        Discover student support and useful services
        at Injibara University.
      </Text>

      <Text style={styles.sectionTitle}>
        Student Support Services
      </Text>

      {studentServices.map((service) => (
        <AppCard key={service.title} style={styles.card}>
          <View style={styles.iconContainer}>
            <Ionicons
              name={service.icon}
              size={25}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.details}>
            <Text style={styles.cardTitle}>
              {service.title}
            </Text>

            <Text style={styles.description}>
              {service.description}
            </Text>
          </View>
        </AppCard>
      ))}

      <Text style={styles.sectionTitle}>
        Services in This Application
      </Text>

      {appServices.map((service) => (
        <AppCard key={service.title} style={styles.card}>
          <View style={styles.iconContainer}>
            <Ionicons
              name={service.icon}
              size={25}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.details}>
            <Text style={styles.cardTitle}>
              {service.title}
            </Text>

            <Text style={styles.description}>
              {service.description}
            </Text>
          </View>
        </AppCard>
      ))}

      <Text style={styles.note}>
        Service details and availability should be
        confirmed through the responsible university offices.
      </Text>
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
    marginBottom: 22,
    lineHeight: 21,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginTop: 12,
    marginBottom: 14,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
    gap: 13,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#EAF1FC",
    justifyContent: "center",
    alignItems: "center",
  },
  details: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  description: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 5,
    lineHeight: 18,
  },
  note: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 12,
    marginBottom: 25,
  },
});
