import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";

import apiClient from "../../api/apiClient";
import AppCard from "../../components/common/AppCard";
import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";
import type { RootState } from "../../store/store";
import type { RoleStackParamList } from "../../types/navigation.types";

type EventsNavigationProp = NativeStackNavigationProp<
  RoleStackParamList,
  "Events"
>;

interface UniversityEvent {
  event_id: number;
  title: string;
  description: string | null;
  location: string | null;
  start_date: string;
  end_date: string;
  registration_deadline?: string | null;
  capacity?: number | null;
  image_url?: string | null;
  status: string;
}

interface EventsResponse {
  success: boolean;
  message: string;
  data: UniversityEvent[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const EVENT_IMAGE =
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000&auto=format&fit=crop&q=85";

const EventsScreen: React.FC = () => {
  const navigation = useNavigation<EventsNavigationProp>();

  const accessToken = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  const [events, setEvents] = useState<UniversityEvent[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadEvents = useCallback(async () => {
    if (!accessToken) {
      setError("Please log in again to view university events.");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      setError("");

      const response = await apiClient.get<EventsResponse>("/events", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        params: {
          page: 1,
          limit: 50,
          ...(search.trim() ? { search: search.trim() } : {}),
        },
      });

      setEvents(response.data.data ?? []);
    } catch (err: any) {
      console.error(
        "Loading university events error:",
        err?.response?.data || err.message
      );

      setEvents([]);
      setError(
        err?.response?.data?.message ||
          "Unable to load university events. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [accessToken, search]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const onRefresh = () => {
    setRefreshing(true);
    loadEvents();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "Date unavailable";
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getEventStatus = (event: UniversityEvent) => {
    const status = event.status?.toLowerCase();
    if (status === "cancelled") return "Cancelled";
    if (status === "completed") return "Completed";

    if (
      event.registration_deadline &&
      new Date(event.registration_deadline).getTime() < Date.now()
    ) {
      return "Registration Closed";
    }

    if (new Date(event.start_date).getTime() < Date.now()) {
      return "Started";
    }

    return "Upcoming";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Upcoming":
        return "#16A34A";
      case "Cancelled":
        return "#DC2626";
      case "Completed":
        return "#64748B";
      case "Registration Closed":
        return "#D97706";
      default:
        return COLORS.primary;
    }
  };

  const renderEvent = ({ item }: { item: UniversityEvent }) => {
    const eventStatus = getEventStatus(item);
    const statusColor = getStatusColor(eventStatus);

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() =>
          navigation.navigate("EventDetails", {
            eventId: item.event_id,
          })
        }
      >
        <AppCard style={styles.eventCard}>
          <Image
            source={{ uri: item.image_url || EVENT_IMAGE }}
            style={styles.eventImage}
            resizeMode="cover"
          />

          <View style={styles.eventBody}>
            <View style={styles.eventTopRow}>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: `${statusColor}18` },
                ]}
              >
                <View
                  style={[styles.statusDot, { backgroundColor: statusColor }]}
                />
                <Text style={[styles.statusText, { color: statusColor }]}>
                  {eventStatus}
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={21}
                color={COLORS.textSecondary}
              />
            </View>

            <Text style={styles.eventTitle}>{item.title}</Text>

            {item.description ? (
              <Text style={styles.eventDescription} numberOfLines={2}>
                {item.description}
              </Text>
            ) : null}

            <View style={styles.infoRow}>
              <Ionicons
                name="calendar-outline"
                size={16}
                color={COLORS.primary}
              />
              <Text style={styles.infoText}>
                {formatDate(item.start_date)}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons
                name="time-outline"
                size={16}
                color={COLORS.primary}
              />
              <Text style={styles.infoText}>
                {formatTime(item.start_date)}
              </Text>
            </View>

            {item.location ? (
              <View style={styles.infoRow}>
                <Ionicons
                  name="location-outline"
                  size={16}
                  color={COLORS.primary}
                />
                <Text style={styles.infoText} numberOfLines={1}>
                  {item.location}
                </Text>
              </View>
            ) : null}

            <View style={styles.detailsButton}>
              <Text style={styles.detailsButtonText}>
                View Event Details
              </Text>
              <Ionicons
                name="arrow-forward"
                size={16}
                color={COLORS.primary}
              />
            </View>
          </View>
        </AppCard>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading university events...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={events}
        keyExtractor={(item) => String(item.event_id)}
        renderItem={renderEvent}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <View style={styles.headerIcon}>
                <Ionicons name="calendar" size={27} color={COLORS.white} />
              </View>
              <Text style={styles.headerTitle}>University Events</Text>
              <Text style={styles.headerDescription}>
                Discover activities, programs, and events happening at
                Injibara University.
              </Text>
            </View>

            <View style={styles.searchContainer}>
              <Ionicons
                name="search-outline"
                size={21}
                color={COLORS.textSecondary}
              />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search events..."
                placeholderTextColor={COLORS.textSecondary}
                style={styles.searchInput}
                returnKeyType="search"
              />
              {search.length > 0 ? (
                <TouchableOpacity onPress={() => setSearch("")}>
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color={COLORS.textSecondary}
                  />
                </TouchableOpacity>
              ) : null}
            </View>

            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Available Events</Text>
                <Text style={styles.sectionSubtitle}>
                  {events.length} event{events.length === 1 ? "" : "s"} found
                </Text>
              </View>
              <Ionicons
                name="calendar-outline"
                size={23}
                color={COLORS.primary}
              />
            </View>

            {error !== "" ? (
              <View style={styles.errorContainer}>
                <Ionicons
                  name="alert-circle-outline"
                  size={20}
                  color={COLORS.error}
                />
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity onPress={onRefresh}>
                  <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        }
        // ✅ FIXED: `null` is not a valid ListEmptyComponent — use `undefined`
        ListEmptyComponent={
          error === "" ? (
            <AppCard style={styles.emptyCard}>
              <Ionicons
                name="calendar-outline"
                size={45}
                color={COLORS.textSecondary}
              />
              <Text style={styles.emptyTitle}>No Events Found</Text>
              <Text style={styles.emptyDescription}>
                There are currently no published events matching your search.
              </Text>
            </AppCard>
          ) : undefined
        }
        ListFooterComponent={
          <View style={styles.footer}>
            <Text style={styles.footerTitle}>Injibara University</Text>
            <Text style={styles.footerText}>
              University Campus Life & Services App
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

export default EventsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: SPACING.md,
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  listContent: { padding: SPACING.md, paddingBottom: SPACING.xl },
  header: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.18)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  headerTitle: { fontSize: 23, fontWeight: "bold", color: COLORS.white },
  headerDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.white,
    marginTop: SPACING.sm,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    height: 50,
    marginBottom: SPACING.lg,
  },
  searchInput: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 14,
    marginLeft: SPACING.sm,
    paddingVertical: 0,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: COLORS.textPrimary },
  sectionSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  eventCard: { padding: 0, marginBottom: SPACING.md, overflow: "hidden" },
  eventImage: {
    width: "100%",
    height: 175,
    backgroundColor: COLORS.border,
  },
  eventBody: { padding: SPACING.md },
  eventTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusDot: { width: 7, height: 7, borderRadius: 4, marginRight: 6 },
  statusText: { fontSize: 11, fontWeight: "bold" },
  eventTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  eventDescription: {
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SPACING.sm,
  },
  infoText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 8,
    flex: 1,
  },
  detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
    marginTop: SPACING.md,
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 8,
    backgroundColor: "#E8F0FF",
  },
  detailsButtonText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "bold",
    marginRight: 7,
  },
  emptyCard: {
    padding: SPACING.xl,
    alignItems: "center",
    marginTop: SPACING.md,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  emptyDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 19,
    marginTop: SPACING.sm,
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEECEC",
    padding: SPACING.md,
    borderRadius: 10,
    marginBottom: SPACING.md,
    gap: 8,
  },
  errorText: { flex: 1, fontSize: 12, color: COLORS.error },
  retryText: { color: COLORS.primary, fontWeight: "bold" },
  footer: { alignItems: "center", paddingVertical: SPACING.xl },
  footerTitle: { fontSize: 15, fontWeight: "bold", color: COLORS.primary },
  footerText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 5,
  },
});