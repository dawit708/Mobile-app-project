
import React, { useCallback, useState } from "react";

import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import {
  useNavigation,
  useFocusEffect,
} from "@react-navigation/native";

import staffServiceRequestApi, {
  StaffAssignedServiceRequest,
} from "../../api/staffServiceRequestApi";

// ======================================
// PROFESSIONAL COLOR PALETTE
// ======================================

const COLORS = {
  primary: "#17324D",
  primaryLight: "#EAF1F7",
  background: "#F4F7FA",
  white: "#FFFFFF",
  text: "#172B4D",
  secondaryText: "#667085",
  border: "#E4EAF0",

  green: "#16866A",
  greenLight: "#E8F5F0",

  orange: "#B7791F",
  orangeLight: "#FFF4DF",

  red: "#C2414B",
  redLight: "#FDECEE",

  purple: "#6B5DD3",
  purpleLight: "#F0EEFF",

  teal: "#0F766E",
  tealLight: "#E6F4F2",

  blue: "#3478B9",
  blueLight: "#EAF2FB",
};

// ======================================
// FEATURE CARD PROPS
// ======================================

type FeatureProps = {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  backgroundColor: string;
  onPress: () => void;
};

// ======================================
// STAFF DASHBOARD
// ======================================

const StaffDashboardScreen = () => {
  const navigation = useNavigation<any>();

  // ======================================
  // ASSIGNED REQUESTS STATE
  // ======================================

  const [assignedRequests, setAssignedRequests] = useState<
    StaffAssignedServiceRequest[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ======================================
  // NAVIGATION
  // ======================================

  const navigateTo = (screenName: string) => {
    const parentNavigation = navigation.getParent();

    if (parentNavigation) {
      parentNavigation.navigate(screenName);
    } else {
      navigation.navigate(screenName);
    }
  };

  // ======================================
  // FETCH STAFF ASSIGNED REQUESTS
  // ======================================

  const fetchAssignedRequests = useCallback(
    async (showLoading = true) => {
      try {
        if (showLoading) {
          setLoading(true);
        }

        setError(null);

        const result =
          await staffServiceRequestApi.getAssignedServiceRequests();

        setAssignedRequests(result);
      } catch (err: unknown) {
        const apiError = err as {
          response?: {
            data?: {
              message?: string;
            };
          };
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
        if (showLoading) {
          setLoading(false);
        }

        setRefreshing(false);
      }
    },
    []
  );

  // ======================================
  // LOAD DATA WHEN SCREEN IS FOCUSED
  // ======================================

  useFocusEffect(
    useCallback(() => {
      fetchAssignedRequests();
    }, [fetchAssignedRequests])
  );

  // ======================================
  // PULL TO REFRESH
  // ======================================

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAssignedRequests(false);
  };

  // ======================================
  // REQUEST STATISTICS
  // ======================================

  const inProgressCount = assignedRequests.filter(
    (request) => request.status === "in_progress"
  ).length;

  const awaitingCount = assignedRequests.filter(
    (request) =>
      request.status === "submitted" ||
      request.status === "accepted"
  ).length;

  // ======================================
  // FORMAT REQUEST STATUS
  // ======================================

  const formatStatus = (status: string) => {
    return status
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  // ======================================
  // FORMAT REQUEST DATE
  // ======================================

  const formatRequestDate = (date: string) => {
    if (!date) {
      return "Date unavailable";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString();
  };

  // ======================================
  // GET PRIORITY COLORS
  // ======================================

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case "urgent":
      case "high":
        return {
          color: COLORS.red,
          backgroundColor: COLORS.redLight,
        };

      case "normal":
        return {
          color: COLORS.orange,
          backgroundColor: COLORS.orangeLight,
        };

      case "low":
        return {
          color: COLORS.green,
          backgroundColor: COLORS.greenLight,
        };

      default:
        return {
          color: COLORS.secondaryText,
          backgroundColor: COLORS.primaryLight,
        };
    }
  };

  // ======================================
  // GET STATUS COLORS
  // ======================================

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return {
          color: COLORS.green,
          backgroundColor: COLORS.greenLight,
        };

      case "in_progress":
        return {
          color: COLORS.blue,
          backgroundColor: COLORS.blueLight,
        };

      case "accepted":
        return {
          color: COLORS.purple,
          backgroundColor: COLORS.purpleLight,
        };

      case "rejected":
      case "cancelled":
        return {
          color: COLORS.red,
          backgroundColor: COLORS.redLight,
        };

      default:
        return {
          color: COLORS.orange,
          backgroundColor: COLORS.orangeLight,
        };
    }
  };

  // ======================================
  // FEATURE CARD COMPONENT
  // ======================================

  const FeatureCard = ({
    title,
    subtitle,
    icon,
    color,
    backgroundColor,
    onPress,
  }: FeatureProps) => (
    <TouchableOpacity
      style={styles.featureCard}
      activeOpacity={0.75}
      onPress={onPress}
    >
      <View
        style={[
          styles.featureIcon,
          { backgroundColor },
        ]}
      >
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

  // ======================================
  // STATISTICS CARD COMPONENT
  // ======================================

  const StatCard = ({
    title,
    value,
    icon,
    color,
    backgroundColor,
  }: {
    title: string;
    value: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    backgroundColor: string;
  }) => (
    <View style={styles.statCard}>
      <View
        style={[
          styles.statIcon,
          { backgroundColor },
        ]}
      >
        <Ionicons name={icon} size={21} color={color} />
      </View>

      <Text style={styles.statValue}>{value}</Text>

      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  // ======================================
  // MAIN UI
  // ======================================

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* ======================================
            HEADER
        ====================================== */}

        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.headerLabel}>
              UNIVERSITY CAMPUS LIFE
            </Text>

            <Text style={styles.headerTitle}>
              Staff Dashboard
            </Text>

            <Text style={styles.headerSubtitle}>
              Manage your assigned campus responsibilities.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.notificationButton}
            activeOpacity={0.75}
            onPress={() => navigateTo("Notifications")}
          >
            <Ionicons
              name="notifications-outline"
              size={25}
              color={COLORS.white}
            />
          </TouchableOpacity>
        </View>

        {/* ======================================
            WELCOME SECTION
        ====================================== */}

        <View style={styles.welcomeCard}>
          <View style={styles.welcomeContent}>
            <Text style={styles.welcomeLabel}>
              WELCOME
            </Text>

            <Text style={styles.welcomeTitle}>
              Staff Member
            </Text>

            <Text style={styles.welcomeDescription}>
              Stay updated with your assigned service
              requests, campus activities and announcements.
            </Text>
          </View>

          <View style={styles.welcomeIcon}>
            <Ionicons
              name="person-circle-outline"
              size={55}
              color={COLORS.white}
            />
          </View>
        </View>

        {/* ======================================
            CAMPUS OVERVIEW
        ====================================== */}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Campus Overview
            </Text>
          </View>

          <View style={styles.statsContainer}>
            <StatCard
              title="Assigned Requests"
              value={loading ? "--" : String(assignedRequests.length)}
              icon="clipboard-outline"
              color={COLORS.blue}
              backgroundColor={COLORS.blueLight}
            />

            <StatCard
              title="In Progress"
              value={loading ? "--" : String(inProgressCount)}
              icon="time-outline"
              color={COLORS.orange}
              backgroundColor={COLORS.orangeLight}
            />

            <StatCard
              title="Awaiting Action"
              value={loading ? "--" : String(awaitingCount)}
              icon="hourglass-outline"
              color={COLORS.green}
              backgroundColor={COLORS.greenLight}
            />
          </View>

          <Text style={styles.dataNotice}>
            Statistics are updated from your assigned service requests.
          </Text>
        </View>

        {/* ======================================
            QUICK ACCESS
        ====================================== */}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Quick Access
            </Text>

            <Text style={styles.sectionCaption}>
              Staff Services
            </Text>
          </View>

          <View style={styles.featuresGrid}>
            <FeatureCard
              title="Announcements"
              subtitle="Manage campus announcements"
              icon="megaphone-outline"
              color={COLORS.blue}
              backgroundColor={COLORS.blueLight}
              onPress={() => navigateTo("Announcements")}
            />

            <FeatureCard
              title="University Events"
              subtitle="View campus events and activities"
              icon="calendar-outline"
              color={COLORS.purple}
              backgroundColor={COLORS.purpleLight}
              onPress={() => navigateTo("Events")}
            />

            <FeatureCard
              title="Service Requests"
              subtitle="View and update assigned requests"
              icon="construct-outline"
              color={COLORS.orange}
              backgroundColor={COLORS.orangeLight}
              onPress={() => navigateTo("AssignedServiceRequests")}
            />

            <FeatureCard
              title="Emergency Alerts"
              subtitle="Access campus emergency information"
              icon="alert-circle-outline"
              color={COLORS.red}
              backgroundColor={COLORS.redLight}
              onPress={() => navigateTo("EmergencyContacts")}
            />

            <FeatureCard
              title="Notifications"
              subtitle="View important staff notifications"
              icon="notifications-outline"
              color={COLORS.blue}
              backgroundColor={COLORS.blueLight}
              onPress={() => navigateTo("Notifications")}
            />

            <FeatureCard
              title="Campus Facilities"
              subtitle="Explore campus facilities and services"
              icon="business-outline"
              color={COLORS.green}
              backgroundColor={COLORS.greenLight}
              onPress={() => navigateTo("CampusFacilities")}
            />

            <FeatureCard
              title="Feedback"
              subtitle="Review student feedback and suggestions"
              icon="chatbubble-ellipses-outline"
              color={COLORS.teal}
              backgroundColor={COLORS.tealLight}
              onPress={() => navigateTo("Feedback")}
            />

            <FeatureCard
              title="Staff Clubs"
              subtitle="Explore staff clubs and activities"
              icon="people-outline"
              color={COLORS.purple}
              backgroundColor={COLORS.purpleLight}
              onPress={() => navigateTo("StaffClubs")}
            />
          </View>
        </View>

        {/* ======================================
            MY ASSIGNED REQUESTS
        ====================================== */}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              My Assigned Requests
            </Text>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => navigateTo("AssignedServiceRequests")}
            >
              <Text style={styles.seeAllText}>
                See All
              </Text>
            </TouchableOpacity>
          </View>

          {/* LOADING STATE */}

          {loading && (
            <View style={styles.requestStateCard}>
              <ActivityIndicator
                size="large"
                color={COLORS.primary}
              />

              <Text style={styles.requestStateText}>
                Loading your assigned requests...
              </Text>
            </View>
          )}

          {/* ERROR STATE */}

          {!loading && error && (
            <View style={styles.requestStateCard}>
              <Ionicons
                name="alert-circle-outline"
                size={38}
                color={COLORS.red}
              />

              <Text style={styles.emptyTitle}>
                Unable to Load Requests
              </Text>

              <Text style={styles.emptyDescription}>
                {error}
              </Text>

              <TouchableOpacity
                style={styles.viewRequestsButton}
                activeOpacity={0.8}
                onPress={() => fetchAssignedRequests()}
              >
                <Text style={styles.viewRequestsText}>
                  Try Again
                </Text>

                <Ionicons
                  name="refresh-outline"
                  size={16}
                  color={COLORS.white}
                />
              </TouchableOpacity>
            </View>
          )}

          {/* EMPTY STATE */}

          {!loading &&
            !error &&
            assignedRequests.length === 0 && (
              <View style={styles.emptyCard}>
                <View style={styles.emptyIcon}>
                  <Ionicons
                    name="clipboard-outline"
                    size={35}
                    color={COLORS.primary}
                  />
                </View>

                <Text style={styles.emptyTitle}>
                  No Assigned Requests
                </Text>

                <Text style={styles.emptyDescription}>
                  You currently have no active service requests
                  assigned to you. New assignments will appear here.
                </Text>

                <TouchableOpacity
                  style={styles.viewRequestsButton}
                  activeOpacity={0.8}
                  onPress={() =>
                    navigateTo("AssignedServiceRequests")
                  }
                >
                  <Text style={styles.viewRequestsText}>
                    View Assigned Requests
                  </Text>

                  <Ionicons
                    name="arrow-forward"
                    size={16}
                    color={COLORS.white}
                  />
                </TouchableOpacity>
              </View>
            )}

          {/* ASSIGNED REQUESTS LIST */}

          {!loading &&
            !error &&
            assignedRequests.length > 0 && (
              <View style={styles.assignedRequestsList}>
                {assignedRequests.slice(0, 3).map((request) => {
                  const priorityStyle = getPriorityColor(
                    request.priority
                  );

                  const statusStyle = getStatusColor(
                    request.status
                  );

                  return (
                    <TouchableOpacity
                      key={request.assignment_id}
                      style={styles.assignedRequestCard}
                      activeOpacity={0.75}
                      onPress={() =>
                        navigateTo("AssignedServiceRequests")
                      }
                    >
                      <View style={styles.requestCardTop}>
                        <View style={styles.requestCardIcon}>
                          <Ionicons
                            name="construct-outline"
                            size={22}
                            color={COLORS.primary}
                          />
                        </View>

                        <View style={styles.requestCardInfo}>
                          <Text
                            style={styles.requestCardTitle}
                            numberOfLines={2}
                          >
                            {request.title}
                          </Text>

                          <Text style={styles.requestCardCategory}>
                            {request.category_name ||
                              "General Service"}
                          </Text>
                        </View>

                        <Ionicons
                          name="chevron-forward"
                          size={19}
                          color={COLORS.secondaryText}
                        />
                      </View>

                      <View style={styles.requestCardDivider} />

                      <View style={styles.requestCardDetails}>
                        <View style={styles.requestDetailItem}>
                          <Ionicons
                            name="calendar-outline"
                            size={14}
                            color={COLORS.secondaryText}
                          />

                          <Text style={styles.requestDetailText}>
                            {formatRequestDate(request.submitted_at)}
                          </Text>
                        </View>

                        <View
                          style={[
                            styles.requestStatusBadge,
                            {
                              backgroundColor:
                                priorityStyle.backgroundColor,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.requestStatusText,
                              { color: priorityStyle.color },
                            ]}
                          >
                            {formatStatus(request.priority)}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.requestStatusContainer}>
                        <Text style={styles.requestStatusLabel}>
                          Current Status
                        </Text>

                        <View
                          style={[
                            styles.requestStatusBadge,
                            {
                              backgroundColor:
                                statusStyle.backgroundColor,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.requestStatusText,
                              { color: statusStyle.color },
                            ]}
                          >
                            {formatStatus(request.status)}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}

                {assignedRequests.length > 3 && (
                  <TouchableOpacity
                    style={styles.allRequestsButton}
                    activeOpacity={0.75}
                    onPress={() =>
                      navigateTo("AssignedServiceRequests")
                    }
                  >
                    <Text style={styles.allRequestsText}>
                      View All {assignedRequests.length} Requests
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      size={17}
                      color={COLORS.primary}
                    />
                  </TouchableOpacity>
                )}
              </View>
            )}
        </View>

        {/* ======================================
            STAFF RESPONSIBILITIES
        ====================================== */}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Staff Responsibilities
            </Text>
          </View>

          <View style={styles.responsibilityCard}>
            <View style={styles.responsibilityItem}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={COLORS.green}
              />

              <Text style={styles.responsibilityText}>
                View and manage service requests assigned to you.
              </Text>
            </View>

            <View style={styles.responsibilityItem}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={COLORS.green}
              />

              <Text style={styles.responsibilityText}>
                Update the progress of authorized service requests.
              </Text>
            </View>

            <View style={styles.responsibilityItem}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={COLORS.green}
              />

              <Text style={styles.responsibilityText}>
                Stay informed about campus announcements and events.
              </Text>
            </View>

            <View style={styles.responsibilityItem}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={COLORS.green}
              />

              <Text style={styles.responsibilityText}>
                Review relevant feedback and staff activities.
              </Text>
            </View>
          </View>
        </View>

        {/* ======================================
            FOOTER
        ====================================== */}

        <View style={styles.footer}>
          <Ionicons
            name="school-outline"
            size={22}
            color={COLORS.secondaryText}
          />

          <Text style={styles.footerText}>
            University Campus Life & Services App
          </Text>

          <Text style={styles.footerCopyright}>
            Staff Portal
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default StaffDashboardScreen;

// ======================================
// STYLES
// ======================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    paddingBottom: 30,
  },

  // HEADER

  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 35,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  headerContent: {
    flex: 1,
    paddingRight: 10,
  },

  headerLabel: {
    color: "#DCE8F2",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
  },

  headerTitle: {
    color: COLORS.white,
    fontSize: 25,
    fontWeight: "800",
    marginTop: 7,
  },

  headerSubtitle: {
    color: "#DCE8F2",
    fontSize: 12,
    marginTop: 6,
  },

  notificationButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },

  // WELCOME CARD

  welcomeCard: {
    backgroundColor: "#214765",
    marginHorizontal: 18,
    marginTop: -17,
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 3,
  },

  welcomeContent: {
    flex: 1,
    paddingRight: 8,
  },

  welcomeLabel: {
    color: "#DCE8F2",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },

  welcomeTitle: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: "800",
    marginTop: 6,
  },

  welcomeDescription: {
    color: "#E2EAF0",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },

  welcomeIcon: {
    marginLeft: 5,
  },

  // GENERAL SECTIONS

  section: {
    marginTop: 25,
    paddingHorizontal: 18,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
  },

  sectionCaption: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.secondaryText,
  },

  // STATISTICS

  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 9,
  },

  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 1,
  },

  statIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  statValue: {
    fontSize: 23,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 12,
  },

  statTitle: {
    color: COLORS.secondaryText,
    fontSize: 10,
    fontWeight: "600",
    marginTop: 4,
  },

  dataNotice: {
    fontSize: 11,
    color: COLORS.secondaryText,
    lineHeight: 17,
    marginTop: 10,
  },

  // QUICK ACCESS GRID

  featuresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },

  featureCard: {
    width: "48%",
    minHeight: 145,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    elevation: 1,
  },

  featureIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  featureTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 11,
  },

  featureSubtitle: {
    fontSize: 10,
    color: COLORS.secondaryText,
    lineHeight: 15,
    marginTop: 5,
    paddingRight: 8,
  },

  featureArrow: {
    position: "absolute",
    right: 10,
    bottom: 11,
  },

  // SEE ALL

  seeAllText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },

  // EMPTY STATE

  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 23,
    alignItems: "center",
    elevation: 1,
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "800",
    marginTop: 13,
  },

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
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 11,
    marginTop: 17,
    gap: 9,
  },

  viewRequestsText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "700",
  },

  // REQUEST LOADING AND ERROR STATES

  requestStateCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 25,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 150,
  },

  requestStateText: {
    color: COLORS.secondaryText,
    fontSize: 12,
    marginTop: 12,
  },

  // ASSIGNED REQUESTS LIST

  assignedRequestsList: {
    gap: 12,
  },

  assignedRequestCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 15,
    elevation: 1,
  },

  requestCardTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  requestCardIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  requestCardInfo: {
    flex: 1,
    marginLeft: 11,
    marginRight: 8,
  },

  requestCardTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "800",
  },

  requestCardCategory: {
    color: COLORS.secondaryText,
    fontSize: 11,
    marginTop: 5,
  },

  requestCardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 13,
  },

  requestCardDetails: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  requestDetailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  requestDetailText: {
    color: COLORS.secondaryText,
    fontSize: 10,
  },

  requestStatusContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },

  requestStatusLabel: {
    color: COLORS.secondaryText,
    fontSize: 11,
    fontWeight: "600",
  },

  requestStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },

  requestStatusText: {
    fontSize: 10,
    fontWeight: "700",
  },

  allRequestsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 8,
  },

  allRequestsText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },

  // STAFF RESPONSIBILITIES

  responsibilityCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 2,
    gap: 15,
    elevation: 1,
  },

  responsibilityItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  responsibilityText: {
    flex: 1,
    color: COLORS.text,
    fontSize: 12,
    lineHeight: 18,
  },

  // FOOTER

  footer: {
    alignItems: "center",
    marginTop: 30,
    paddingHorizontal: 18,
  },

  footerText: {
    color: COLORS.secondaryText,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 7,
  },

  footerCopyright: {
    color: COLORS.secondaryText,
    fontSize: 10,
    marginTop: 4,
  },
});
