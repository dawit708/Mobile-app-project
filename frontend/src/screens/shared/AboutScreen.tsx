
import React from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useTheme } from "../../context/ThemeContext";

export default function AboutScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>UC</Text>
        </View>

        <Text style={styles.appName}>
          University Campus Life & Services App
        </Text>

        <Text style={styles.subtitle}>
          Campus information and services in one application.
        </Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>About the Application</Text>

          <Text style={styles.description}>
            The University Campus Life & Services App is designed
            to help students, staff, administrators and guests
            access important campus information and services
            through a single mobile application.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Main Features</Text>

          {[
            "Campus announcements",
            "University events",
            "Clubs and organizations",
            "Campus facilities and services",
            "Campus maps and location services",
            "Service requests and feedback",
            "Notifications",
            "Role-based dashboards",
          ].map((item, index) => (
            <View key={index} style={styles.featureRow}>
              <Text style={styles.bullet}>✓</Text>
              <Text style={styles.featureText}>{item}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Technology</Text>

          <Text style={styles.description}>
            Frontend: React Native, Expo and TypeScript
          </Text>

          <Text style={styles.description}>
            Backend: Node.js and Express
          </Text>

          <Text style={styles.description}>
            Database: PostgreSQL
          </Text>

          <Text style={styles.description}>
            API: REST API
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Project Information</Text>

          <Text style={styles.description}>
            Project: University Campus Life & Services App
          </Text>

          <Text style={styles.description}>
            Institution: Injibara University
          </Text>

          <Text style={styles.description}>
            Project type: University capstone project
          </Text>
        </View>

        <Text style={styles.footer}>
          University Campus Life & Services App
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      padding: 20,
      paddingBottom: 35,
    },
    logoContainer: {
      width: 85,
      height: 85,
      borderRadius: 22,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      alignSelf: "center",
      marginTop: 10,
    },
    logo: {
      color: "#FFFFFF",
      fontSize: 30,
      fontWeight: "900",
    },
    appName: {
      fontSize: 21,
      fontWeight: "800",
      color: colors.text,
      textAlign: "center",
      marginTop: 18,
    },
    subtitle: {
      fontSize: 13,
      color: colors.secondaryText,
      textAlign: "center",
      marginTop: 8,
      marginBottom: 22,
      lineHeight: 20,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 17,
      marginBottom: 15,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: "800",
      color: colors.text,
      marginBottom: 12,
    },
    description: {
      fontSize: 13,
      color: colors.secondaryText,
      lineHeight: 21,
      marginBottom: 8,
    },
    featureRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 11,
      gap: 10,
    },
    bullet: {
      color: colors.success,
      fontWeight: "800",
      fontSize: 16,
    },
    featureText: {
      color: colors.text,
      fontSize: 13,
      flex: 1,
    },
    footer: {
      textAlign: "center",
      color: colors.secondaryText,
      fontSize: 11,
      marginTop: 10,
    },
  });
