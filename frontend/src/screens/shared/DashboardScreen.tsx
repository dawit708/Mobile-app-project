
import React from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from "react-native";

import AppCard from "../../components/common/AppCard";
import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";

interface DashboardScreenProps {
  role: string;
}

const DashboardScreen: React.FC<DashboardScreenProps> = ({ role }) => {
  const isStudent = role === "Student";

  const quickActions = [
    { icon: "📢", title: "Announcements", description: "Latest campus news" },
    { icon: "📅", title: "Events", description: "Explore campus events" },
    { icon: "🏢", title: "Facilities", description: "Find campus services" },
    { icon: "📝", title: "Service Requests", description: "Request assistance" },
    { icon: "📍", title: "Campus Map", description: "Explore campus locations" },
    { icon: "☎️", title: "Emergency", description: "Important contacts" },
  ];

  const announcements = [
    {
      title: "Welcome to Campus Life",
      description: "Explore campus services and stay updated with university information.",
      date: "Latest update",
    },
    {
      title: "University Activities",
      description: "Stay informed about upcoming university programs and activities.",
      date: "Campus news",
    },
  ];

  const upcomingEvents = [
    {
      title: "Student Orientation",
      date: "Upcoming",
      location: "University Campus",
    },
    {
      title: "Campus Community Program",
      date: "Upcoming",
      location: "Main Campus",
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome Header */}
        <View style={styles.header}>
          <Text style={styles.welcome}>
            Welcome to Campus Life 
          </Text>

          <Text style={styles.role}>
            {role} Dashboard
          </Text>

          <Text style={styles.headerDescription}>
            Your university life, services, and information in one place.
          </Text>
        </View>

        {/* Student Overview */}
        {isStudent && (
          <>
            <Text style={styles.sectionTitle}>
              Your Campus at a Glance
            </Text>

            <View style={styles.overviewContainer}>
              <AppCard style={styles.overviewCard}>
                <Text style={styles.overviewIcon}>📢</Text>
                <Text style={styles.overviewNumber}>--</Text>
                <Text style={styles.overviewLabel}>Announcements</Text>
              </AppCard>

              <AppCard style={styles.overviewCard}>
                <Text style={styles.overviewIcon}>📅</Text>
                <Text style={styles.overviewNumber}>--</Text>
                <Text style={styles.overviewLabel}>Upcoming Events</Text>
              </AppCard>

              <AppCard style={styles.overviewCard}>
                <Text style={styles.overviewIcon}>📝</Text>
                <Text style={styles.overviewNumber}>--</Text>
                <Text style={styles.overviewLabel}>My Requests</Text>
              </AppCard>
            </View>
          </>
        )}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>
          Quick Services
        </Text>

        <View style={styles.cards}>
          {quickActions.map((service) => (
            <TouchableOpacity
              key={service.title}
              activeOpacity={0.8}
              style={styles.actionWrapper}
              onPress={() => {
                // Navigation will be connected in the next step.
              }}
            >
              <AppCard style={styles.card}>
                <Text style={styles.icon}>{service.icon}</Text>

                <Text style={styles.cardTitle}>
                  {service.title}
                </Text>

                <Text style={styles.description}>
                  {service.description}
                </Text>
              </AppCard>
            </TouchableOpacity>
          ))}
        </View>

        {/* Student Announcements */}
        {isStudent && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Latest Announcements
              </Text>
              <Text style={styles.viewAll}>View All</Text>
            </View>

            {announcements.map((item, index) => (
              <AppCard key={index} style={styles.listCard}>
                <Text style={styles.listTitle}>
                  📢 {item.title}
                </Text>

                <Text style={styles.listDescription}>
                  {item.description}
                </Text>

                <Text style={styles.dateText}>
                  {item.date}
                </Text>
              </AppCard>
            ))}

            {/* Upcoming Events */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Upcoming Events
              </Text>
              <Text style={styles.viewAll}>View All</Text>
            </View>

            {upcomingEvents.map((event, index) => (
              <AppCard key={index} style={styles.listCard}>
                <Text style={styles.listTitle}>
                  📅 {event.title}
                </Text>

                <Text style={styles.listDescription}>
                  {event.location}
                </Text>

                <Text style={styles.dateText}>
                  {event.date}
                </Text>
              </AppCard>
            ))}

            {/* Service Request Status */}
            <Text style={styles.sectionTitle}>
              My Service Requests
            </Text>

            <AppCard style={styles.requestCard}>
              <View style={styles.requestHeader}>
                <Text style={styles.listTitle}>
                  📝 Request Status
                </Text>

                <Text style={styles.statusBadge}>
                  No data yet
                </Text>
              </View>

              <Text style={styles.listDescription}>
                Your submitted service requests and their progress
                will appear here.
              </Text>
            </AppCard>
          </>
        )}

        {/* Footer */}
        <Text style={styles.footer}>
          University Campus Life & Services
        </Text>

        <Text style={styles.footerSubtext}>
          Injibara University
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
    paddingBottom: SPACING.xl,
  },

  header: {
    backgroundColor: COLORS.primary,
    padding: SPACING.lg,
    borderRadius: 18,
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
    fontWeight: "600",
  },

  headerDescription: {
    color: "#E5EDF8",
    fontSize: 13,
    marginTop: SPACING.sm,
    lineHeight: 20,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
    marginTop: SPACING.sm,
  },

  overviewContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: SPACING.md,
  },

  overviewCard: {
    width: "31%",
    minHeight: 115,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.sm,
  },

  overviewIcon: {
    fontSize: 21,
  },

  overviewNumber: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.primary,
    marginTop: 5,
  },

  overviewLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 4,
  },

  cards: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  actionWrapper: {
    width: "48%",
    marginBottom: SPACING.md,
  },

  card: {
    minHeight: 135,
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
    lineHeight: 18,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: SPACING.md,
  },

  viewAll: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "600",
    marginBottom: SPACING.md,
  },

  listCard: {
    marginBottom: SPACING.md,
  },

  listTitle: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: "700",
  },

  listDescription: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: SPACING.sm,
    lineHeight: 19,
  },

  dateText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "600",
    marginTop: SPACING.sm,
  },

  requestCard: {
    marginBottom: SPACING.md,
  },

  requestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
  },

  statusBadge: {
    backgroundColor: "#EEF3FF",
    color: "#244A78",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    fontSize: 11,
    fontWeight: "600",
  },

  footer: {
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: SPACING.xl,
    fontSize: 13,
  },

  footerSubtext: {
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 4,
    fontSize: 12,
  },
});

export default DashboardScreen;
