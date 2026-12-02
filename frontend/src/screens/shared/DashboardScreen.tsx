
import React from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import AppCard from "../../components/common/AppCard";
import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";

interface DashboardScreenProps {
  role: string;
}

const DashboardScreen: React.FC<DashboardScreenProps> = ({ role }) => {
  const services = [
    { icon: "📢", title: "Announcements", description: "Latest campus news" },
    { icon: "📅", title: "Events", description: "University activities" },
    { icon: "🏢", title: "Facilities", description: "Campus services" },
    { icon: "🔔", title: "Notifications", description: "Important updates" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.welcome}>Welcome to Campus Life</Text>
          <Text style={styles.role}>{role} Dashboard</Text>
        </View>

        <Text style={styles.sectionTitle}>Campus Overview</Text>

        <View style={styles.cards}>
          {services.map((service) => (
            <AppCard key={service.title} style={styles.card}>
              <Text style={styles.icon}>{service.icon}</Text>
              <Text style={styles.cardTitle}>{service.title}</Text>
              <Text style={styles.description}>
                {service.description}
              </Text>
            </AppCard>
          ))}
        </View>

        <Text style={styles.footer}>
          University Campus Life & Services
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
  },
  header: {
    backgroundColor: COLORS.primary,
    padding: SPACING.lg,
    borderRadius: 16,
    marginBottom: SPACING.lg,
  },
  welcome: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: "700",
  },
  role: {
    color: "#DCE8F8",
    fontSize: 15,
    marginTop: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  cards: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    minHeight: 135,
    marginBottom: SPACING.md,
  },
  icon: {
    fontSize: 27,
    marginBottom: SPACING.sm,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: SPACING.xs,
  },
  footer: {
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: SPACING.lg,
  },
});

export default DashboardScreen;
