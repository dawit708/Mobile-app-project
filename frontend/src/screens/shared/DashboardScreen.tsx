
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";

import AppCard from "../../components/common/AppCard";
import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";
import { RootState } from "../../store/store";
import { RoleStackParamList } from "../../types/navigation.types";
import studentDashboardApi, {
  Announcement,
  UniversityEvent,
  ServiceRequest,
} from "../../api/studentDashboardApi";

type DashboardRole = "Student" | "Staff" | "Admin" | "Guest";

interface DashboardScreenProps {
  role: DashboardRole;
}

type DashboardNavigationProp = NativeStackNavigationProp<RoleStackParamList>;

const CAMPUS_IMAGE =
  "https://images.unsplash.com/photo-1562774053-701939374585?w=1200&auto=format&fit=crop&q=85";

const EVENT_IMAGE =
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=85";

const studentFeatures = [
  {
    title: "Announcements",
    description: "Latest university information",
    icon: "megaphone-outline" as const,
    color: "#2563EB",
  },
  {
    title: "University Events",
    description: "Explore upcoming events",
    icon: "calendar-outline" as const,
    color: "#7C3AED",
  },
  {
    title: "Student Clubs",
    description: "Explore student communities",
    icon: "people-outline" as const,
    color: "#0891B2",
  },
  {
    title: "Campus Facilities",
    description: "Find campus facilities",
    icon: "business-outline" as const,
    color: "#059669",
  },
  {
    title: "Service Requests",
    description: "Submit and track requests",
    icon: "construct-outline" as const,
    color: "#D97706",
  },
  {
  title: "Student Feedback",
  description: "Submit feedback and view admin responses",
  icon: "chatbubble-ellipses-outline" as const,
  color: "#0F766E",
},
  {
    title: "Emergency Contacts",
    description: "Important contact information",
    icon: "call-outline" as const,
    color: "#DC2626",
  },
  {
    title: "Notifications",
    description: "View your notifications",
    icon: "notifications-outline" as const,
    color: "#9333EA",
  },
  {
  title: "Contact Administration",
  description: "Send messages to university administrators",
  icon: "mail-outline" as const,
  color: "#2563EB",
},
  {
    title: "Injibara University Campus Map",
    description: "Find buildings and campus locations",
    icon: "map-outline" as const,
    color: "#0D9488",
  },
];

const formatDate = (dateString?: string | null): string => {
  if (!dateString) return "Date not available";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Date not available";
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const formatDateTime = (dateString?: string | null): string => {
  if (!dateString) return "Date not available";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Date not available";
  }

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getDisplayStatus = (status?: string): string => {
  if (!status) return "Unknown";

  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getStatusColor = (status?: string): string => {
  const normalizedStatus = status?.toLowerCase() ?? "";

  if (
    normalizedStatus === "completed" ||
    normalizedStatus === "published" ||
    normalizedStatus === "accepted"
  ) {
    return COLORS.success;
  }

  if (
    normalizedStatus === "rejected" ||
    normalizedStatus === "cancelled"
  ) {
    return COLORS.error;
  }

  if (
    normalizedStatus === "in_progress" ||
    normalizedStatus === "assigned"
  ) {
    return COLORS.info;
  }

  return COLORS.warning;
};

const DashboardScreen: React.FC<DashboardScreenProps> = ({ role }) => {
  const navigation = useNavigation<DashboardNavigationProp>();

  const { user, accessToken } = useSelector(
    (state: RootState) => state.auth
  );

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [events, setEvents] = useState<UniversityEvent[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboardData = useCallback(async () => {
    if (!accessToken) {
      setError("Please log in again to view your dashboard.");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      setError("");

      const results = await Promise.allSettled([
        studentDashboardApi.getAnnouncements(accessToken),
        studentDashboardApi.getEvents(accessToken),
        studentDashboardApi.getMyServiceRequests(accessToken),
      ]);

      const [announcementResult, eventResult, requestResult] = results;

      if (announcementResult.status === "fulfilled") {
        setAnnouncements(announcementResult.value.items ?? []);
      } else {
        setAnnouncements([]);
      }

      if (eventResult.status === "fulfilled") {
        setEvents(eventResult.value.items ?? []);
      } else {
        setEvents([]);
      }

      if (requestResult.status === "fulfilled") {
        setServiceRequests(requestResult.value ?? []);
      } else {
        setServiceRequests([]);
      }

      const allFailed = results.every(
        (result) => result.status === "rejected"
      );

      if (allFailed) {
        setError(
          "Unable to load dashboard information. Please check your connection and try again."
        );
      }
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError("Something went wrong while loading your dashboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [accessToken]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  // ============================================================
  // NAVIGATION HELPERS
  // ============================================================

  const goToAnnouncements = () => {
    (navigation.getParent() as any)?.navigate("Announcements");
  };

  const goToEvents = () => {
    (navigation.getParent() as any)?.navigate("Events");
  };

  const goToAnnouncementDetails = (announcementId: number) => {
    (navigation.getParent() as any)?.navigate("AnnouncementDetails", {
      announcementId,
    });
  };

  const goToEventDetails = (eventId: number) => {
    (navigation.getParent() as any)?.navigate("EventDetails", {
      eventId,
    });
  };

  const goToProfile = () => {
    (navigation as any).navigate("RoleTabs", {
      screen: "Profile",
    });
  };

  // Opens the Campus Map screen after it is registered in the navigator.
 const goToCampusMap = () => {
  (navigation.getParent() as any)?.navigate("CampusMap");
};
const goToStudentFeedback = () => {
  (navigation.getParent() as any)?.navigate("StudentFeedback");
};
  const goToClubs = () => {
    (navigation.getParent() as any)?.navigate("Clubs");
  };

  const goToCampusFacilities = () => {
    (navigation.getParent() as any)?.navigate("CampusFacilities");
  };

  // NEW: Navigate to Student Service Requests
  const goToMyServiceRequests = () => {
    (navigation.getParent() as any)?.navigate("MyServiceRequests");
  };
const goToContactAdministration = () => {
  (navigation.getParent() as any)?.navigate(
    "StudentSendNotification"
  );
};
 const goToEmergencyContacts = () => {
  (navigation.getParent() as any)?.navigate("EmergencyContacts");
};
const goToNotifications = () => {
  (navigation.getParent() as any)?.navigate("Notifications");
};
  const getFeatureAction = (title: string) => {
    switch (title) {
      case "Announcements":
        return goToAnnouncements;

      case "University Events":
        return goToEvents;

      case "Student Clubs":
        return goToClubs;

      case "Campus Facilities":
        return goToCampusFacilities;
    case "Student Feedback":
      return goToStudentFeedback;
      case "Service Requests":
        return goToMyServiceRequests;
case "Contact Administration":
  return goToContactAdministration;
      case "Injibara University Campus Map":
        return goToCampusMap;
 case "Emergency Contacts":
      return goToEmergencyContacts;
       case "Notifications":
      return goToNotifications;
      default:

        return undefined;
    }
  };

  const upcomingEvents = [...events]
    .filter((event) => {
      const startDate = new Date(event.start_date);

      return (
        !Number.isNaN(startDate.getTime()) &&
        startDate.getTime() >= Date.now() &&
        event.status?.toLowerCase() === "published"
      );
    })
    .sort(
      (a, b) =>
        new Date(a.start_date).getTime() -
        new Date(b.start_date).getTime()
    )
    .slice(0, 3);

  const pendingRequests = serviceRequests.filter((request) => {
    const status = request.status?.toLowerCase();

    return (
      status !== "completed" &&
      status !== "rejected" &&
      status !== "cancelled"
    );
  }).length;

  const firstName = user?.full_name
    ? user.full_name.trim().split(" ")[0]
    : "Student";

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>
          Loading your dashboard...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.universityLabel}>
              INJIBARA UNIVERSITY
            </Text>

            <Text style={styles.welcomeText}>
              Welcome, {firstName}!
            </Text>

            <Text style={styles.subtitle}>
              Your campus life starts here.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.profileButton}
            onPress={goToProfile}
            activeOpacity={0.8}
          >
            {user?.profile_image_url ? (
              <Image
                source={{ uri: user.profile_image_url }}
                style={styles.profileImage}
              />
            ) : (
              <Ionicons
                name="person"
                size={26}
                color={COLORS.primary}
              />
            )}
          </TouchableOpacity>
        </View>

        {/* Campus Banner */}
        <ImageBackground
          source={{ uri: CAMPUS_IMAGE }}
          style={styles.banner}
          imageStyle={styles.bannerImage}
        >
          <View style={styles.bannerOverlay}>
            <Text style={styles.bannerTitle}>
              Discover Your Campus
            </Text>

            <Text style={styles.bannerDescription}>
              Stay connected with university news, events, and services.
            </Text>

            <TouchableOpacity
              style={styles.bannerButton}
              onPress={goToAnnouncements}
              activeOpacity={0.85}
            >
              <Text style={styles.bannerButtonText}>
                Explore Now
              </Text>

              <Ionicons
                name="arrow-forward"
                size={17}
                color={COLORS.primary}
              />
            </TouchableOpacity>
          </View>
        </ImageBackground>

        {/* Error Message */}
        {error ? (
          <View style={styles.errorContainer}>
            <Ionicons
              name="alert-circle-outline"
              size={22}
              color={COLORS.error}
            />

            <View style={styles.errorTextContainer}>
              <Text style={styles.errorText}>{error}</Text>

              <TouchableOpacity onPress={handleRefresh}>
                <Text style={styles.retryText}>Try again</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {/* Statistics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Your Campus Overview
          </Text>

          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: "#DBEAFE" },
                ]}
              >
                <Ionicons
                  name="megaphone-outline"
                  size={22}
                  color="#2563EB"
                />
              </View>

              <Text style={styles.statNumber}>
                {announcements.length}
              </Text>

              <Text style={styles.statLabel}>
                Announcements
              </Text>
            </View>

            <View style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: "#EDE9FE" },
                ]}
              >
                <Ionicons
                  name="calendar-outline"
                  size={22}
                  color="#7C3AED"
                />
              </View>

              <Text style={styles.statNumber}>
                {upcomingEvents.length}
              </Text>

              <Text style={styles.statLabel}>
                Upcoming Events
              </Text>
            </View>

            <View style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: "#FEF3C7" },
                ]}
              >
                <Ionicons
                  name="construct-outline"
                  size={22}
                  color="#D97706"
                />
              </View>

              <Text style={styles.statNumber}>
                {pendingRequests}
              </Text>

              <Text style={styles.statLabel}>
                Active Requests
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Access */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Quick Access
            </Text>
          </View>

          <View style={styles.featuresGrid}>
            {studentFeatures.map((feature) => {
              const card = (
                <AppCard key={feature.title}>
                  <View style={styles.featureCard}>
                    <View
                      style={[
                        styles.featureIcon,
                        {
                          backgroundColor: `${feature.color}15`,
                        },
                      ]}
                    >
                      <Ionicons
                        name={feature.icon}
                        size={25}
                        color={feature.color}
                      />
                    </View>

                    <Text style={styles.featureTitle}>
                      {feature.title}
                    </Text>

                    <Text style={styles.featureDescription}>
                      {feature.description}
                    </Text>
                  </View>
                </AppCard>
              );

              const action = getFeatureAction(feature.title);

              return action ? (
                <TouchableOpacity
                  key={feature.title}
                  style={styles.featureWrapper}
                  activeOpacity={0.75}
                  onPress={action}
                >
                  {card}
                </TouchableOpacity>
              ) : (
                <View
                  key={feature.title}
                  style={styles.featureWrapper}
                >
                  {card}
                </View>
              );
            })}
          </View>
        </View>

        {/* Upcoming Events */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Upcoming Events
            </Text>

            <TouchableOpacity
              onPress={goToEvents}
              activeOpacity={0.7}
            >
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          {upcomingEvents.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons
                name="calendar-outline"
                size={32}
                color={COLORS.textSecondary}
              />

              <Text style={styles.emptyTitle}>
                No upcoming events
              </Text>

              <Text style={styles.emptyDescription}>
                New university events will appear here when published.
              </Text>
            </View>
          ) : (
            upcomingEvents.map((event) => (
              <TouchableOpacity
                key={event.event_id}
                activeOpacity={0.8}
                onPress={() =>
                  goToEventDetails(event.event_id)
                }
              >
                <AppCard>
                  <View style={styles.eventCard}>
                    <Image
                      source={{
                        uri: event.image_url || EVENT_IMAGE,
                      }}
                      style={styles.eventImage}
                    />

                    <View style={styles.eventContent}>
                      <Text
                        style={styles.eventTitle}
                        numberOfLines={2}
                      >
                        {event.title}
                      </Text>

                      <View style={styles.eventInfoRow}>
                        <Ionicons
                          name="calendar-outline"
                          size={15}
                          color={COLORS.textSecondary}
                        />

                        <Text style={styles.eventInfoText}>
                          {formatDateTime(event.start_date)}
                        </Text>
                      </View>

                      <View style={styles.eventInfoRow}>
                        <Ionicons
                          name="location-outline"
                          size={15}
                          color={COLORS.textSecondary}
                        />

                        <Text
                          style={styles.eventInfoText}
                          numberOfLines={1}
                        >
                          {event.location || "Location not specified"}
                        </Text>
                      </View>
                    </View>

                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color={COLORS.textSecondary}
                    />
                  </View>
                </AppCard>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Latest Announcements */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Latest Announcements
            </Text>

            <TouchableOpacity
              onPress={goToAnnouncements}
              activeOpacity={0.7}
            >
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          {announcements.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons
                name="megaphone-outline"
                size={32}
                color={COLORS.textSecondary}
              />

              <Text style={styles.emptyTitle}>
                No announcements available
              </Text>

              <Text style={styles.emptyDescription}>
                Published university announcements will appear here.
              </Text>
            </View>
          ) : (
            announcements.slice(0, 3).map((announcement) => (
              <TouchableOpacity
                key={announcement.announcement_id}
                activeOpacity={0.8}
                onPress={() =>
                  goToAnnouncementDetails(
                    announcement.announcement_id
                  )
                }
              >
                <AppCard>
                  <View style={styles.announcementCard}>
                    <View style={styles.announcementIcon}>
                      <Ionicons
                        name="notifications-outline"
                        size={22}
                        color={COLORS.primary}
                      />
                    </View>

                    <View style={styles.announcementContent}>
                      <Text
                        style={styles.announcementTitle}
                        numberOfLines={2}
                      >
                        {announcement.title}
                      </Text>

                      <Text
                        style={styles.announcementDescription}
                        numberOfLines={2}
                      >
                        {announcement.content}
                      </Text>

                      <Text style={styles.announcementDate}>
                        {formatDate(
                          announcement.published_at ||
                            announcement.created_at
                        )}
                      </Text>
                    </View>

                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color={COLORS.textSecondary}
                    />
                  </View>
                </AppCard>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Service Requests */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              My Service Requests
            </Text>

            <TouchableOpacity
              onPress={goToMyServiceRequests}
              activeOpacity={0.7}
            >
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          {serviceRequests.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons
                name="construct-outline"
                size={32}
                color={COLORS.textSecondary}
              />

              <Text style={styles.emptyTitle}>
                No service requests yet
              </Text>

              <Text style={styles.emptyDescription}>
                Your submitted service requests will appear here.
              </Text>
            </View>
          ) : (
            serviceRequests.slice(0, 3).map((request) => (
              <AppCard key={request.request_id}>
                <View style={styles.requestCard}>
                  <View style={styles.requestContent}>
                    <Text style={styles.requestTitle}>
                      {request.title}
                    </Text>

                    <Text style={styles.requestDate}>
                      Submitted: {formatDate(request.submitted_at)}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: `${getStatusColor(
                          request.status
                        )}18`,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color: getStatusColor(request.status),
                        },
                      ]}
                    >
                      {getDisplayStatus(request.status)}
                    </Text>
                  </View>
                </View>
              </AppCard>
            ))
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerTitle}>
            Injibara University
          </Text>

          <Text style={styles.footerDescription}>
            University Campus Life & Services App
          </Text>

          <Text style={styles.footerCopyright}>
            Connecting our campus community.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
  },

  loadingText: {
    marginTop: SPACING.md,
    color: COLORS.textSecondary,
    fontSize: 14,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },

  headerTextContainer: {
    flex: 1,
  },

  universityLabel: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
  },

  welcomeText: {
    color: COLORS.textPrimary,
    fontSize: 25,
    fontWeight: "800",
    marginTop: 5,
  },

  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 5,
  },

  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  profileImage: {
    width: "100%",
    height: "100%",
  },

  banner: {
    height: 190,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
    borderRadius: 18,
    overflow: "hidden",
  },

  bannerImage: {
    borderRadius: 18,
  },

  bannerOverlay: {
    flex: 1,
    justifyContent: "center",
    padding: SPACING.lg,
    backgroundColor: "rgba(0, 25, 65, 0.62)",
  },

  bannerTitle: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: "800",
  },

  bannerDescription: {
    color: COLORS.white,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
    maxWidth: "90%",
  },

  bannerButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    marginTop: 14,
    gap: 7,
  },

  bannerButtonText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },

  errorContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FEE2E2",
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    padding: SPACING.md,
    borderRadius: 10,
    gap: 10,
  },

  errorTextContainer: {
    flex: 1,
  },

  errorText: {
    color: COLORS.error,
    fontSize: 13,
    lineHeight: 19,
  },

  retryText: {
    color: COLORS.primary,
    fontWeight: "700",
    marginTop: 6,
  },

  section: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.md,
  },

  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: "800",
  },

  seeAllText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "700",
  },

  statsContainer: {
    flexDirection: "row",
    gap: 10,
  },

  statCard: {
    flex: 1,
    minHeight: 125,
    backgroundColor: COLORS.surface,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },

  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  statNumber: {
    color: COLORS.textPrimary,
    fontSize: 23,
    fontWeight: "800",
    marginTop: 10,
  },

  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 3,
  },

  featuresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  featureWrapper: {
    width: "48%",
    marginBottom: SPACING.sm,
  },

  featureCard: {
    minHeight: 125,
    paddingVertical: 7,
  },

  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  featureTitle: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: "700",
  },

  featureDescription: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 5,
    lineHeight: 16,
  },

  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    alignItems: "center",
  },

  emptyTitle: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "700",
    marginTop: 10,
  },

  emptyDescription: {
    color: COLORS.textSecondary,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 5,
  },

  eventCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  eventImage: {
    width: 76,
    height: 76,
    borderRadius: 10,
    backgroundColor: COLORS.border,
  },

  eventContent: {
    flex: 1,
  },

  eventTitle: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },

  eventInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 5,
  },

  eventInfoText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 11,
  },

  announcementCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  announcementIcon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: `${COLORS.primary}15`,
    alignItems: "center",
    justifyContent: "center",
  },

  announcementContent: {
    flex: 1,
  },

  announcementTitle: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "700",
  },

  announcementDescription: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },

  announcementDate: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 7,
  },

  requestCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  requestContent: {
    flex: 1,
  },

  requestTitle: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "700",
  },

  requestDate: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 6,
  },

  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 7,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "700",
  },

  footer: {
    alignItems: "center",
    paddingVertical: 30,
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  footerTitle: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "800",
  },

  footerDescription: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 5,
  },

  footerCopyright: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 8,
  },
});

export default DashboardScreen;
