
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import { useNavigation, useRoute } from "@react-navigation/native";
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";

import apiClient from "../../api/apiClient";
import AppCard from "../../components/common/AppCard";
import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";
import type { RootState } from "../../store/store";
import type { RoleStackParamList } from "../../types/navigation.types";

type EventDetailsProps = NativeStackScreenProps<
  RoleStackParamList,
  "EventDetails"
>;

type EventDetailsNavigationProp =
  NativeStackNavigationProp<RoleStackParamList, "EventDetails">;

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

interface EventDetailsResponse {
  success: boolean;
  message: string;
  data: UniversityEvent;
}

interface Registration {
  event_id: number;
  status?: string;
}

interface RegistrationsResponse {
  success: boolean;
  message: string;
  data: Registration[];
}

const EVENT_IMAGE =
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000&auto=format&fit=crop&q=85";

const EventDetailsScreen: React.FC<EventDetailsProps> = ({
  route,
}) => {
  const navigation = useNavigation<EventDetailsNavigationProp>();
  const { eventId } = route.params;

  const accessToken = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  const [event, setEvent] = useState<UniversityEvent | null>(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadEventDetails = useCallback(async () => {
    if (!accessToken) {
      setError("Please log in again to view event details.");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      setError("");

      const [eventResponse, registrationResponse] = await Promise.all([
        apiClient.get<EventDetailsResponse>(`/events/${eventId}`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }),
        apiClient.get<RegistrationsResponse>("/events/my-registrations", {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }),
      ]);

      const eventData = eventResponse.data.data;
      const registrations = registrationResponse.data.data ?? [];

      setEvent(eventData);

      const existingRegistration = registrations.find(
        (registration) =>
          Number(registration.event_id) === Number(eventId) &&
          registration.status?.toLowerCase() !== "cancelled"
      );

      setIsRegistered(Boolean(existingRegistration));
    } catch (err: any) {
      console.error(
        "Loading event details error:",
        err?.response?.data || err.message
      );

      setError(
        err?.response?.data?.message ||
          "Unable to load event details. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [accessToken, eventId]);

  useEffect(() => {
    loadEventDetails();
  }, [loadEventDetails]);

  const onRefresh = () => {
    setRefreshing(true);
    loadEventDetails();
  };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "Not specified";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDateTime = (dateString: string | null | undefined) => {
    if (!dateString) return "Not specified";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const registrationIsClosed = () => {
    if (!event) return true;

    if (
      event.status.toLowerCase() === "cancelled" ||
      event.status.toLowerCase() === "completed"
    ) {
      return true;
    }

    if (
      event.registration_deadline &&
      new Date(event.registration_deadline).getTime() < Date.now()
    ) {
      return true;
    }

    if (new Date(event.start_date).getTime() < Date.now()) {
      return true;
    }

    return false;
  };

  const registerForEvent = async () => {
    if (!accessToken || !event) {
      Alert.alert("Login required", "Please log in to register for this event.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await apiClient.post(
        `/events/${event.event_id}/register`,
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      setIsRegistered(true);

      Alert.alert(
        "Registration Successful",
        response.data.message ||
          "You have successfully registered for this event."
      );
    } catch (err: any) {
      console.error(
        "Event registration error:",
        err?.response?.data || err.message
      );

      Alert.alert(
        "Registration Failed",
        err?.response?.data?.message ||
          "Unable to register for this event. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const cancelRegistration = () => {
    if (!event) return;

    Alert.alert(
      "Cancel Registration",
      "Are you sure you want to cancel your registration for this event?",
      [
        {
          text: "Keep Registration",
          style: "cancel",
        },
        {
          text: "Cancel Registration",
          style: "destructive",
          onPress: confirmCancelRegistration,
        },
      ]
    );
  };

  const confirmCancelRegistration = async () => {
    if (!accessToken || !event) return;

    try {
      setSubmitting(true);

      const response = await apiClient.patch(
        `/events/${event.event_id}/cancel-registration`,
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      setIsRegistered(false);

      Alert.alert(
        "Registration Cancelled",
        response.data.message ||
          "Your event registration has been cancelled."
      );
    } catch (err: any) {
      console.error(
        "Cancel event registration error:",
        err?.response?.data || err.message
      );

      Alert.alert(
        "Unable to Cancel",
        err?.response?.data?.message ||
          "Unable to cancel your registration. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading event details...</Text>
      </SafeAreaView>
    );
  }

  if (error || !event) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={COLORS.error}
        />
        <Text style={styles.errorTitle}>Unable to Load Event</Text>
        <Text style={styles.errorText}>
          {error || "The requested event could not be found."}
        </Text>

        <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const closed = registrationIsClosed();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
          />
        }
      >
        <Image
          source={{
            uri: event.image_url || EVENT_IMAGE,
          }}
          style={styles.eventImage}
          resizeMode="cover"
        />

        <View style={styles.content}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons
              name="arrow-back"
              size={19}
              color={COLORS.primary}
            />
            <Text style={styles.backButtonText}>Back to Events</Text>
          </TouchableOpacity>

          <View style={styles.titleSection}>
            <Text style={styles.eventTitle}>{event.title}</Text>

            <View style={styles.statusBadge}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor:
                      event.status.toLowerCase() === "published"
                        ? "#16A34A"
                        : "#D97706",
                  },
                ]}
              />
              <Text style={styles.statusText}>
                {event.status.charAt(0).toUpperCase() +
                  event.status.slice(1)}
              </Text>
            </View>
          </View>

          <AppCard style={styles.informationCard}>
            <Text style={styles.sectionTitle}>Event Information</Text>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="calendar-outline"
                  size={21}
                  color={COLORS.primary}
                />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Start Date</Text>
                <Text style={styles.infoValue}>
                  {formatDateTime(event.start_date)}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="calendar"
                  size={21}
                  color={COLORS.primary}
                />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>End Date</Text>
                <Text style={styles.infoValue}>
                  {formatDateTime(event.end_date)}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="location-outline"
                  size={21}
                  color={COLORS.primary}
                />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Location</Text>
                <Text style={styles.infoValue}>
                  {event.location || "Location not specified"}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="time-outline"
                  size={21}
                  color={COLORS.primary}
                />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Registration Deadline</Text>
                <Text style={styles.infoValue}>
                  {formatDate(event.registration_deadline)}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="people-outline"
                  size={21}
                  color={COLORS.primary}
                />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Event Capacity</Text>
                <Text style={styles.infoValue}>
                  {event.capacity
                    ? `${event.capacity} participants`
                    : "Not limited"}
                </Text>
              </View>
            </View>
          </AppCard>

          <AppCard style={styles.descriptionCard}>
            <Text style={styles.sectionTitle}>About This Event</Text>
            <Text style={styles.descriptionText}>
              {event.description || "No additional event description provided."}
            </Text>
          </AppCard>

          <AppCard style={styles.registrationCard}>
            <View style={styles.registrationHeader}>
              <Ionicons
                name="clipboard-outline"
                size={24}
                color={COLORS.primary}
              />
              <Text style={styles.registrationTitle}>
                Event Registration
              </Text>
            </View>

            {isRegistered ? (
              <>
                <View style={styles.registeredMessage}>
                  <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color="#16A34A"
                  />
                  <Text style={styles.registeredText}>
                    You are registered for this event.
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.cancelButton,
                    submitting && styles.disabledButton,
                  ]}
                  onPress={cancelRegistration}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator color={COLORS.error} />
                  ) : (
                    <Text style={styles.cancelButtonText}>
                      Cancel Registration
                    </Text>
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.registrationDescription}>
                  Register to participate in this university event.
                </Text>

                <TouchableOpacity
                  style={[
                    styles.registerButton,
                    (closed || submitting) && styles.disabledButton,
                  ]}
                  onPress={registerForEvent}
                  disabled={closed || submitting}
                >
                  {submitting ? (
                    <ActivityIndicator color={COLORS.white} />
                  ) : (
                    <>
                      <Ionicons
                        name="checkmark-circle-outline"
                        size={19}
                        color={COLORS.white}
                      />
                      <Text style={styles.registerButtonText}>
                        {closed
                          ? "Registration Unavailable"
                          : "Register for Event"}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </>
            )}
          </AppCard>

          <View style={styles.footer}>
            <Text style={styles.footerTitle}>Injibara University</Text>
            <Text style={styles.footerText}>
              University Campus Life & Services App
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default EventDetailsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: SPACING.md,
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  eventImage: {
    width: "100%",
    height: 235,
    backgroundColor: COLORS.border,
  },
  content: {
    padding: SPACING.md,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
  },
  backButtonText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "600",
    marginLeft: 7,
  },
  titleSection: {
    marginBottom: SPACING.lg,
  },
  eventTitle: {
    fontSize: 23,
    fontWeight: "bold",
    color: COLORS.textPrimary,
    lineHeight: 31,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#E8F8F0",
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 7,
    marginTop: SPACING.md,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 7,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "bold",
    color: COLORS.textPrimary,
  },
  informationCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SPACING.md,
  },
  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#E8F0FF",
    justifyContent: "center",
    alignItems: "center",
  },
  infoContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  infoLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  infoValue: {
    fontSize: 13,
    color: COLORS.textPrimary,
    fontWeight: "600",
    marginTop: 4,
  },
  descriptionCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  descriptionText: {
    fontSize: 13,
    lineHeight: 22,
    color: COLORS.textSecondary,
  },
  registrationCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  registrationHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  registrationTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.textPrimary,
    marginLeft: SPACING.sm,
  },
  registrationDescription: {
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  registeredMessage: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F8F0",
    padding: SPACING.md,
    borderRadius: 10,
  },
  registeredText: {
    color: "#15803D",
    fontSize: 13,
    fontWeight: "600",
    marginLeft: SPACING.sm,
    flex: 1,
  },
  registerButton: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
  },
  registerButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "bold",
    marginLeft: 8,
  },
  cancelButton: {
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.error,
    justifyContent: "center",
    alignItems: "center",
    marginTop: SPACING.md,
  },
  cancelButtonText: {
    color: COLORS.error,
    fontSize: 13,
    fontWeight: "bold",
  },
  disabledButton: {
    opacity: 0.55,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  errorText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: SPACING.sm,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: 9,
    marginTop: SPACING.lg,
  },
  retryButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "bold",
  },
  footer: {
    alignItems: "center",
    paddingVertical: SPACING.xl,
  },
  footerTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  footerText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 5,
  },
});
