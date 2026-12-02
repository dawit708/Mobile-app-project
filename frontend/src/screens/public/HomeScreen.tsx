
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import AppCard from "../../components/common/AppCard";
import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";

const HomeScreen = () => {
  const [search, setSearch] = useState("");

  const categories = [
    { title: "Announcements", icon: "megaphone-outline" as const },
    { title: "Events", icon: "calendar-outline" as const },
    { title: "Clubs", icon: "people-outline" as const },
    { title: "Facilities", icon: "business-outline" as const },
  ];

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.logo}>Injibara CAMPUS LIFE</Text>
            <Text style={styles.university}>University Campus of life</Text>
          </View>

          <Pressable style={styles.notificationButton}>
            <Ionicons
              name="notifications-outline"
              size={24}
              color={COLORS.white}
            />
          </Pressable>
        </View>

        <Text style={styles.heroTitle}>
          My Campus,{ "\n" } in Injibara.
        </Text>

        <Text style={styles.heroDescription}>
          Discover university life, services, events
          and important updates in one place.
        </Text>

        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={21}
            color={COLORS.secondary}
          />

          <TextInput
            placeholder="Search campus information..."
            placeholderTextColor={COLORS.secondary}
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
          />
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Explore Your Campus
          </Text>
          <Text style={styles.sectionSubtitle}>
            Everything you need to know about campus life.
          </Text>
        </View>

        <View style={styles.categoryGrid}>
          {categories.map((item) => (
            <AppCard key={item.title} style={styles.categoryCard}>
              <View style={styles.iconContainer}>
                <Ionicons
                  name={item.icon}
                  size={26}
                  color={COLORS.primary}
                />
              </View>

              <Text style={styles.categoryTitle}>
                {item.title}
              </Text>

              <Text style={styles.categoryDescription}>
                Explore campus {item.title.toLowerCase()}.
              </Text>
            </AppCard>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            About Campus Life
          </Text>
        </View>

        <AppCard style={styles.informationCard}>
          <View style={styles.aboutIcon}>
            <Ionicons
              name="school-outline"
              size={30}
              color={COLORS.white}
            />
          </View>

          <Text style={styles.aboutTitle}>
            One platform for your university
          </Text>

          <Text style={styles.aboutDescription}>
           Injibara University.
           Welcome to Injibara University
           Explore university announcements, academic information, student services and campus activities.
           Your Injibara University connection
          </Text>
        </AppCard>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Quick Information
          </Text>
        </View>

        <AppCard style={styles.quickCard}>
          <Ionicons
            name="information-circle-outline"
            size={24}
            color={COLORS.primary}
          />
          <View style={styles.quickText}>
            <Text style={styles.quickTitle}>
              Campus information
            </Text>
            <Text style={styles.quickDescription}>
              Find important university information and
              public services in one application.
            </Text>
          </View>
        </AppCard>

        <View style={styles.footer}>
          <Text style={styles.footerTitle}>
            CAMPUS LIFE
          </Text>
          <Text style={styles.footerText}>
            University Campus Life & Services Application
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 55,
    paddingHorizontal: SPACING.lg,
    paddingBottom: 30,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    color: "#DCE8F8",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 2,
  },
  university: {
    color: COLORS.white,
    fontSize: 14,
    marginTop: 5,
  },
  notificationButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#315586",
    justifyContent: "center",
    alignItems: "center",
  },
  heroTitle: {
    color: COLORS.white,
    fontSize: 32,
    fontWeight: "800",
    lineHeight: 39,
    marginTop: 32,
  },
  heroDescription: {
    color: "#DCE8F8",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 22,
  },
  searchBox: {
    height: 52,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 14,
  },
  content: {
    padding: SPACING.lg,
  },
  sectionHeader: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 19,
    fontWeight: "700",
  },
  sectionSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 5,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  categoryCard: {
    width: "48%",
    minHeight: 145,
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    backgroundColor: "#EAF1FC",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  categoryDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 5,
    lineHeight: 18,
  },
  informationCard: {
    padding: 20,
  },
  aboutIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  aboutTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  aboutDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 21,
    marginTop: 8,
  },
  quickCard: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  quickText: {
    flex: 1,
  },
  quickTitle: {
    color: COLORS.textPrimary,
    fontWeight: "700",
    fontSize: 14,
  },
  quickDescription: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },
  footer: {
    alignItems: "center",
    marginTop: 35,
    marginBottom: 25,
  },
  footerTitle: {
    color: COLORS.primary,
    fontWeight: "800",
    letterSpacing: 2,
  },
  footerText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 6,
    textAlign: "center",
  },
});

export default HomeScreen;
