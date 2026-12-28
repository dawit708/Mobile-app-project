import React, { useCallback, useState } from "react";
import {
  ScrollView, StyleSheet, Text, TouchableOpacity, View,
  StatusBar, ActivityIndicator, RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import staffServiceRequestApi, {
  StaffAssignedServiceRequest,
} from "../../api/staffServiceRequestApi";

const COLORS = {
  primary: "#0F2A47",
  primaryLight: "#EBF0F7",
  background: "#F5F6F9",
  white: "#FFFFFF",
  text: "#14213D",
  secondaryText: "#5F6B7E",
  border: "#E6E9F0",
  accent: "#D4A336",

  green: "#13795B",
  greenLight: "#E7F4EE",
  orange: "#A86412",
  orangeLight: "#FDF2E1",
  red: "#B83240",
  redLight: "#FCEBED",
  purple: "#5B4BC4",
  purpleLight: "#EFEDFC",
  teal: "#0F6E72",
  tealLight: "#E4F3F3",
  blue: "#2867B2",
  blueLight: "#E9F1FB",
};

type FeatureProps = {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  backgroundColor: string;
  onPress: () => void;
};

const StaffDashboardScreen = () => {
  const navigation = useNavigation<any>();
  const user = useSelector((state: RootState) => state.auth.user);
  const staffName = user?.full_name?.trim() || "Staff";

  const [assignedRequests, setAssignedRequests] = useState<StaffAssignedServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigateTo = (screenName: string) => {
    const parentNavigation = navigation.getParent();
    if (parentNavigation) {
      parentNavigation.navigate(screenName);
    } else {
      navigation.navigate(screenName);
    }
  };

  const fetchAssignedRequests = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      setError(null);
      const result = await staffServiceRequestApi.getAssignedServiceRequests();
      setAssignedRequests(result);
    } catch (err: unknown) {
      const apiError = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      console.error(
        "Fetch Staff assigned requests error:",
        apiError.response?.data || apiError.message
      );
      setError(
        apiError.response?.data?.message ||
          "Unable to load assigned service requests."
      );
    } finally {
      if (showLoading) setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchAssignedRequests();
    }, [fetchAssignedRequests])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAssignedRequests(false);
  };

  const inProgressCount = assignedRequests.filter(
    (request) => request.status === "in_progress"
  ).length;

  const awaitingCount = assignedRequests.filter(
    (request) => request.status === "submitted" || request.status === "accepted"
  ).length;

  const formatStatus = (status: string) =>
    status.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

  const formatRequestDate = (date: string) => {
    if (!date) return "Date unavailable";
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";
    return parsedDate.toLocaleDateString();
  };

  const tone = (color: string, backgroundColor: string) => ({ color, backgroundColor });

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case "urgent":
      case "high":
        return tone(COLORS.red, COLORS.redLight);
      case "normal":
        return tone(COLORS.orange, COLORS.orangeLight);
      case "low":
        return tone(COLORS.green, COLORS.greenLight);
      default:
        return tone(COLORS.secondaryText, COLORS.primaryLight);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return tone(COLORS.green, COLORS.greenLight);
      case "in_progress":
        return tone(COLORS.blue, COLORS.blueLight);
      case "accepted":
        return tone(COLORS.purple, COLORS.purpleLight);
      case "rejected":
      case "cancelled":
        return tone(COLORS.red, COLORS.redLight);
      default:
        return tone(COLORS.orange, COLORS.orangeLight);
    }
  };

  const FeatureCard = ({ title, subtitle, icon, color, backgroundColor, onPress }: FeatureProps) => (
    <TouchableOpacity style={styles.featureCard} activeOpacity={0.75} onPress={onPress}>
      <View style={[styles.featureIcon, { backgroundColor }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureSubtitle}>{subtitle}</Text>
      <Ionicons
        name="chevron-forward"
        size={18}
        color={COLORS.secondaryText}
        style={styles.featureArrow}
      />
    </TouchableOpacity>
  );

  const StatCard = ({ title, value, icon, color, backgroundColor }: {
    title: string;
    value: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    backgroundColor: string;
  }) => (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor }]}>
        <Ionicons name={icon} size={21} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        style={styles.mainScroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.headerLabel}>UNIVERSITY CAMPUS LIFE</Text>
            <Text style={styles.headerTitle}>Staff Dashboard</Text>
            <Text style={styles.headerSubtitle}>Manage your campus responsibilities</Text>
          </View>
          <TouchableOpacity
            style={styles.notificationButton}
            activeOpacity={0.75}
            onPress={() => navigateTo("Notifications")}
          >
            <Ionicons name="notifications-outline" size={25} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        {/* WELCOME */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeContent}>
            <Text style={styles.welcomeLabel}>WELCOME BACK</Text>
            <Text style={styles.welcomeTitle} numberOfLines={2}>{staffName}</Text>
            <Text style={styles.welcomeRole}>University Staff</Text>
            <Text style={styles.welcomeDescription}>
              Stay updated with your assigned tasks and campus activities.
            </Text>
          </View>
          <View style={styles.welcomeIcon}>
            <Ionicons name="person-circle-outline" size={58} color={COLORS.white} />
          </View>
        </View>

        {/* CAMPUS OVERVIEW */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Campus Overview</Text>
            <Text style={styles.sectionCaption}>Your Activity</Text>
          </View>
          <View style={styles.statsContainer}>
            <StatCard title="Assigned Requests" value={loading ? "--" : String(assignedRequests.length)}
              icon="clipboard-outline" color={COLORS.blue} backgroundColor={COLORS.blueLight} />
            <StatCard title="In Progress" value={loading ? "--" : String(inProgressCount)}
              icon="time-outline" color={COLORS.orange} backgroundColor={COLORS.orangeLight} />
            <StatCard title="Awaiting Action" value={loading ? "--" : String(awaitingCount)}
              icon="hourglass-outline" color={COLORS.green} backgroundColor={COLORS.greenLight} />
          </View>
        </View>

        {/* QUICK ACCESS */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick Access</Text>
            <Text style={styles.sectionCaption}>Staff Services</Text>
          </View>
          <View style={styles.featuresGrid}>
            <FeatureCard title="Announcements" subtitle="View campus announcements"
              icon="megaphone-outline" color={COLORS.blue} backgroundColor={COLORS.blueLight}
              onPress={() => navigateTo("Announcements")} />
            <FeatureCard title="Campus Map" subtitle="Explore university locations and buildings"
              icon="map-outline" color={COLORS.teal} backgroundColor={COLORS.tealLight}
              onPress={() => navigateTo("CampusMap")} />
            <FeatureCard title="University Events" subtitle="View campus events and activities"
              icon="calendar-outline" color={COLORS.purple} backgroundColor={COLORS.purpleLight}
              onPress={() => navigateTo("Events")} />
            <FeatureCard title="Service Requests" subtitle="View and update assigned requests"
              icon="construct-outline" color={COLORS.orange} backgroundColor={COLORS.orangeLight}
              onPress={() => navigateTo("AssignedServiceRequests")} />
            <FeatureCard title="Emergency Alerts" subtitle="Access campus emergency information"
              icon="alert-circle-outline" color={COLORS.red} backgroundColor={COLORS.redLight}
              onPress={() => navigateTo("EmergencyContacts")} />
            <FeatureCard title="Notifications" subtitle="View important staff notifications"
              icon="notifications-outline" color={COLORS.blue} backgroundColor={COLORS.blueLight}
              onPress={() => navigateTo("Notifications")} />
            <FeatureCard title="Campus Facilities" subtitle="Explore campus facilities and services"
              icon="business-outline" color={COLORS.green} backgroundColor={COLORS.greenLight}
              onPress={() => navigateTo("CampusFacilities")} />
            <FeatureCard title="Staff Clubs" subtitle="Explore staff clubs and activities"
              icon="people-outline" color={COLORS.purple} backgroundColor={COLORS.purpleLight}
              onPress={() => navigateTo("StaffClubs")} />
          </View>
        </View>

        {/* MY ASSIGNED REQUESTS */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Assigned Requests</Text>
            <TouchableOpacity activeOpacity={0.7} onPress={() => navigateTo("AssignedServiceRequests")}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          {loading && (
            <View style={styles.requestStateCard}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.requestStateText}>Loading your assigned requests...</Text>
            </View>
          )}

          {!loading && error && (
            <View style={styles.requestStateCard}>
              <Ionicons name="alert-circle-outline" size={38} color={COLORS.red} />
              <Text style={styles.emptyTitle}>Unable to Load Requests</Text>
              <Text style={styles.emptyDescription}>{error}</Text>
              <TouchableOpacity style={styles.viewRequestsButton} activeOpacity={0.8}
                onPress={() => fetchAssignedRequests()}>
                <Text style={styles.viewRequestsText}>Try Again</Text>
                <Ionicons name="refresh-outline" size={16} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          )}

          {!loading && !error && assignedRequests.length === 0 && (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Ionicons name="clipboard-outline" size={35} color={COLORS.primary} />
              </View>
              <Text style={styles.emptyTitle}>No Assigned Requests</Text>
              <Text style={styles.emptyDescription}>
                You currently have no active service requests assigned to you. New assignments will appear here.
              </Text>
              <TouchableOpacity style={styles.viewRequestsButton} activeOpacity={0.8}
                onPress={() => navigateTo("AssignedServiceRequests")}>
                <Text style={styles.viewRequestsText}>View Assigned Requests</Text>
                <Ionicons name="arrow-forward" size={16} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          )}

          {!loading && !error && assignedRequests.length > 0 && (
            <View style={styles.assignedRequestsList}>
              {assignedRequests.slice(0, 3).map((request) => {
                const priorityStyle = getPriorityColor(request.priority);
                const statusStyle = getStatusColor(request.status);
                return (
                  <TouchableOpacity
                    key={request.assignment_id}
                    style={styles.assignedRequestCard}
                    activeOpacity={0.75}
                    onPress={() => navigateTo("AssignedServiceRequests")}
                  >
                    <View style={styles.requestCardTop}>
                      <View style={styles.requestCardIcon}>
                        <Ionicons name="construct-outline" size={22} color={COLORS.primary} />
                      </View>
                      <View style={styles.requestCardInfo}>
                        <Text style={styles.requestCardTitle} numberOfLines={2}>{request.title}</Text>
                        <Text style={styles.requestCardCategory}>
                          {request.category_name || "General Service"}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={19} color={COLORS.secondaryText} />
                    </View>
                    <View style={styles.requestCardDivider} />
                    <View style={styles.requestCardDetails}>
                      <View style={styles.requestDetailItem}>
                        <Ionicons name="calendar-outline" size={14} color={COLORS.secondaryText} />
                        <Text style={styles.requestDetailText}>
                          {formatRequestDate(request.submitted_at)}
                        </Text>
                      </View>
                      <View style={[styles.requestStatusBadge, { backgroundColor: priorityStyle.backgroundColor }]}>
                        <Text style={[styles.requestStatusText, { color: priorityStyle.color }]}>
                          {formatStatus(request.priority)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.requestStatusContainer}>
                      <Text style={styles.requestStatusLabel}>Current Status</Text>
                      <View style={[styles.requestStatusBadge, { backgroundColor: statusStyle.backgroundColor }]}>
                        <Text style={[styles.requestStatusText, { color: statusStyle.color }]}>
                          {formatStatus(request.status)}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}

              {assignedRequests.length > 3 && (
                <TouchableOpacity style={styles.allRequestsButton} activeOpacity={0.75}
                  onPress={() => navigateTo("AssignedServiceRequests")}>
                  <Text style={styles.allRequestsText}>View All {assignedRequests.length} Requests</Text>
                  <Ionicons name="arrow-forward" size={17} color={COLORS.primary} />
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Ionicons name="school-outline" size={22} color={COLORS.secondaryText} />
          <Text style={styles.footerText}>University Campus Life & Services App</Text>
          <Text style={styles.footerCopyright}>Staff Portal</Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default StaffDashboardScreen;

const SHADOW = {
  shadowColor: "#0F2A47",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.07,
  shadowRadius: 10,
  elevation: 2,
};

const CARD = {
  backgroundColor: COLORS.white,
  borderRadius: 18,
  borderWidth: 1,
  borderColor: COLORS.border,
  ...SHADOW,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  mainScroll: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 45 },

  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingTop: 52,
    paddingBottom: 62,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: { flex: 1, paddingRight: 12 },
  headerLabel: { color: COLORS.accent, fontSize: 11, fontWeight: "700", letterSpacing: 1.2 },
  headerTitle: { color: COLORS.white, fontSize: 28, fontWeight: "800", marginTop: 8 },
  headerSubtitle: { color: "#C5D3E3", fontSize: 13, marginTop: 5 },
  notificationButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },

  welcomeCard: {
    ...CARD,
    marginHorizontal: 18,
    marginTop: -36,
    padding: 18,
    borderLeftWidth: 5,
    borderLeftColor: COLORS.accent,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 5,
  },
  welcomeContent: { flex: 1, paddingRight: 10 },
  welcomeLabel: { color: COLORS.secondaryText, fontSize: 10, fontWeight: "700", letterSpacing: 1 },
  welcomeTitle: { color: COLORS.text, fontSize: 21, fontWeight: "800", marginTop: 5 },
  welcomeRole: { color: COLORS.blue, fontSize: 12, fontWeight: "700", marginTop: 3 },
  welcomeDescription: { color: COLORS.secondaryText, fontSize: 12, lineHeight: 18, marginTop: 7 },
  welcomeIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  section: { marginTop: 28, paddingHorizontal: 18 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: COLORS.text },
  sectionCaption: { fontSize: 12, fontWeight: "600", color: COLORS.secondaryText },

  statsContainer: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  statCard: { ...CARD, flex: 1, paddingVertical: 15, paddingHorizontal: 8, alignItems: "center" },
  statIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 25, fontWeight: "800", color: COLORS.text, marginTop: 9 },
  statTitle: {
    color: COLORS.secondaryText,
    fontSize: 10,
    fontWeight: "600",
    marginTop: 3,
    textAlign: "center",
  },

  featuresGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  featureCard: { ...CARD, width: "48.2%", minHeight: 152, padding: 15, marginBottom: 13 },
  featureIcon: { width: 46, height: 46, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  featureTitle: { fontSize: 14, fontWeight: "800", color: COLORS.text, marginTop: 13 },
  featureSubtitle: {
    fontSize: 11,
    color: COLORS.secondaryText,
    lineHeight: 16,
    marginTop: 5,
    paddingRight: 12,
  },
  featureArrow: { position: "absolute", right: 12, top: 28 },

  seeAllText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    overflow: "hidden",
  },

  emptyCard: { ...CARD, padding: 26, alignItems: "center" },
  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: { color: COLORS.text, fontSize: 16, fontWeight: "800", marginTop: 13 },
  emptyDescription: {
    textAlign: "center",
    fontSize: 12,
    color: COLORS.secondaryText,
    lineHeight: 19,
    marginTop: 7,
  },
  viewRequestsButton: {
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 24,
    marginTop: 17,
    gap: 9,
  },
  viewRequestsText: { color: COLORS.white, fontSize: 13, fontWeight: "700" },

  requestStateCard: {
    ...CARD,
    padding: 25,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 160,
  },
  requestStateText: { color: COLORS.secondaryText, fontSize: 12, marginTop: 12 },

  assignedRequestsList: { gap: 13 },
  assignedRequestCard: { ...CARD, padding: 16 },
  requestCardTop: { flexDirection: "row", alignItems: "center" },
  requestCardIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  requestCardInfo: { flex: 1, marginLeft: 12, marginRight: 8 },
  requestCardTitle: { color: COLORS.text, fontSize: 14, fontWeight: "800", lineHeight: 19 },
  requestCardCategory: { color: COLORS.secondaryText, fontSize: 11, marginTop: 4 },
  requestCardDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 13 },
  requestCardDetails: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  requestDetailItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  requestDetailText: { color: COLORS.secondaryText, fontSize: 11 },
  requestStatusContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 11,
  },
  requestStatusLabel: { color: COLORS.secondaryText, fontSize: 11, fontWeight: "600" },
  requestStatusBadge: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 20 },
  requestStatusText: { fontSize: 10, fontWeight: "700" },
  allRequestsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 13,
    gap: 8,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  allRequestsText: { color: COLORS.primary, fontSize: 13, fontWeight: "700" },

  responsibilityCard: { ...CARD, padding: 16, marginTop: 2, gap: 15 },
  responsibilityItem: { flexDirection: "row", alignItems: "center", gap: 10 },
  responsibilityText: { flex: 1, color: COLORS.text, fontSize: 12, lineHeight: 18 },

  footer: {
    alignItems: "center",
    marginTop: 32,
    marginHorizontal: 18,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerText: { color: COLORS.secondaryText, fontSize: 11, fontWeight: "600", marginTop: 7 },
  footerCopyright: { color: COLORS.secondaryText, fontSize: 10, marginTop: 4 },
});