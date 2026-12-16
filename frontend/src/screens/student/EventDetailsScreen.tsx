import React, { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { useTheme } from "../../context/ThemeContext";
import { adminEventApi } from "../../api/adminApi";

import type { RoleStackParamList } from "../../types/navigation.types";

type Props = NativeStackScreenProps<
  RoleStackParamList,
  "EventDetails"
>;

interface Event {
  id?: number;
  event_id?: number;
  title: string;
  description?: string | null;
  location?: string | null;
  start_date: string;
  end_date: string;
  registration_deadline?: string | null;
  capacity?: number | null;
  image_url?: string | null;
  status: "draft" | "published" | "cancelled" | "completed";
}

const getEvent = (response: any): Event => {
  const outer = response?.data ?? response;

  let result =
    outer?.data ??
    outer?.event ??
    outer;

  if (Array.isArray(result)) {
    result = result[0];
  }

  return result as Event;
};

const formatDate = (value?: string | null): string => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
};

const EventDetailsScreen: React.FC<Props> = ({ route }) => {
  const { colors } = useTheme();

  const { eventId } = route.params;

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await adminEventApi.getById(eventId);

        const result = getEvent(response);

        if (active) {
          if (result) {
            setEvent(result);
          } else {
            setError("Event not found.");
          }
        }
      } catch (err: any) {
        if (active) {
          setError(
            err?.response?.data?.message ||
              err?.message ||
              "Unable to load event details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadEvent();

    return () => {
      active = false;
    };
  }, [eventId]);

  const styles = createStyles(colors);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />

        <Text style={styles.loadingText}>
          Loading event...
        </Text>
      </View>
    );
  }

  if (error || !event) {
    return (
      <View style={styles.center}>
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={colors.secondaryText}
        />

        <Text style={styles.errorText}>
          {error || "Event not found."}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {event.image_url ? (
        <Image
          source={{ uri: event.image_url }}
          style={styles.eventImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Ionicons
            name="calendar-outline"
            size={55}
            color="#FFFFFF"
          />

          <Text style={styles.placeholderText}>
            University Event
          </Text>
        </View>
      )}

      <View style={styles.headerCard}>
        <Text style={styles.headerLabel}>
          INJIBARA UNIVERSITY
        </Text>

        <Text style={styles.title}>
          {event.title}
        </Text>

        <Text style={styles.statusBadge}>
          {event.status}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Event Description
        </Text>

        <Text style={styles.description}>
          {event.description || "No description available."}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Event Information
        </Text>

        <InfoRow
          icon="location-outline"
          label="Location"
          value={event.location || "Not specified"}
          styles={styles}
        />

        <InfoRow
          icon="calendar-outline"
          label="Start Date"
          value={formatDate(event.start_date)}
          styles={styles}
        />

        <InfoRow
          icon="calendar"
          label="End Date"
          value={formatDate(event.end_date)}
          styles={styles}
        />

        <InfoRow
          icon="time-outline"
          label="Registration Deadline"
          value={formatDate(event.registration_deadline)}
          styles={styles}
        />

        <InfoRow
          icon="people-outline"
          label="Capacity"
          value={
            event.capacity == null
              ? "Not specified"
              : String(event.capacity)
          }
          styles={styles}
        />

        <InfoRow
          icon="checkmark-circle-outline"
          label="Event Status"
          value={event.status}
          styles={styles}
        />
      </View>
    </ScrollView>
  );
};

interface InfoRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  styles: ReturnType<typeof createStyles>;
}

const InfoRow: React.FC<InfoRowProps> = ({
  icon,
  label,
  value,
  styles,
}) => (
  <View style={styles.infoRow}>
    <Ionicons
      name={icon}
      size={20}
      color="#2563EB"
    />

    <View style={styles.infoText}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

export default EventDetailsScreen;

const createStyles = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    content: {
      padding: 16,
      paddingBottom: 30,
    },

    center: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: 25,
      backgroundColor: colors.background,
    },

    loadingText: {
      marginTop: 12,
      color: colors.secondaryText,
      fontSize: 14,
    },

    errorText: {
      color: colors.text,
      fontSize: 15,
      textAlign: "center",
      marginTop: 12,
    },

    eventImage: {
      width: "100%",
      height: 210,
      borderRadius: 17,
      marginBottom: 15,
      backgroundColor: colors.border,
    },

    imagePlaceholder: {
      height: 180,
      borderRadius: 17,
      marginBottom: 15,
      backgroundColor: "#123B70",
      justifyContent: "center",
      alignItems: "center",
    },

    placeholderText: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "700",
      marginTop: 10,
    },

    headerCard: {
      backgroundColor: colors.card,
      borderRadius: 15,
      padding: 18,
      marginBottom: 15,
      borderWidth: 1,
      borderColor: colors.border,
    },

    headerLabel: {
      color: colors.primary,
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 1,
    },

    title: {
      color: colors.text,
      fontSize: 22,
      fontWeight: "800",
      marginTop: 9,
      marginBottom: 14,
    },

    statusBadge: {
      alignSelf: "flex-start",
      overflow: "hidden",
      backgroundColor: "#16A34A",
      color: "#FFFFFF",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      fontSize: 11,
      fontWeight: "700",
      textTransform: "capitalize",
    },

    card: {
      backgroundColor: colors.card,
      borderRadius: 15,
      padding: 17,
      marginBottom: 15,
      borderWidth: 1,
      borderColor: colors.border,
    },

    sectionTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "800",
      marginBottom: 14,
    },

    description: {
      color: colors.text,
      fontSize: 14,
      lineHeight: 24,
    },

    infoRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      paddingVertical: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: 12,
    },

    infoText: {
      flex: 1,
    },

    infoLabel: {
      color: colors.secondaryText,
      fontSize: 11,
      marginBottom: 4,
    },

    infoValue: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "600",
    },
  });