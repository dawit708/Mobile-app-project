import React, { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { useTheme } from "../../context/ThemeContext";
import { adminAnnouncementApi } from "../../api/adminApi";

import type { RoleStackParamList } from "../../types/navigation.types";

type Props = NativeStackScreenProps<
  RoleStackParamList,
  "AnnouncementDetails"
>;

interface Announcement {
  id?: number;
  announcement_id?: number;
  title: string;
  content: string;
  audience?: string;
  status?: string;
  published_at?: string | null;
  expires_at?: string | null;
}

const getAnnouncement = (response: any): Announcement => {
  const outer = response?.data ?? response;

  let result =
    outer?.data ??
    outer?.announcement ??
    outer;

  if (Array.isArray(result)) {
    result = result[0];
  }

  return result as Announcement;
};

const formatDate = (value?: string | null): string => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
};

const AnnouncementDetailsScreen: React.FC<Props> = ({ route }) => {
  const { colors } = useTheme();

  const { announcementId } = route.params;

  const [announcement, setAnnouncement] =
    useState<Announcement | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadAnnouncement = async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await adminAnnouncementApi.getById(announcementId);

        const result = getAnnouncement(response);

        if (active) {
          if (result) {
            setAnnouncement(result);
          } else {
            setError("Announcement not found.");
          }
        }
      } catch (err: any) {
        if (active) {
          setError(
            err?.response?.data?.message ||
              err?.message ||
              "Unable to load announcement details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadAnnouncement();

    return () => {
      active = false;
    };
  }, [announcementId]);

  const styles = createStyles(colors);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />

        <Text style={styles.loadingText}>
          Loading announcement...
        </Text>
      </View>
    );
  }

  if (error || !announcement) {
    return (
      <View style={styles.center}>
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={colors.secondaryText}
        />

        <Text style={styles.errorText}>
          {error || "Announcement not found."}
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
      <View style={styles.headerCard}>
        <View style={styles.headerIcon}>
          <Ionicons
            name="megaphone-outline"
            size={30}
            color="#FFFFFF"
          />
        </View>

        <Text style={styles.headerLabel}>
          UNIVERSITY ANNOUNCEMENT
        </Text>

        <Text style={styles.title}>
          {announcement.title}
        </Text>

        <View style={styles.badgeRow}>
          <Text style={styles.statusBadge}>
            {announcement.status || "Published"}
          </Text>

          <Text style={styles.audienceBadge}>
            {announcement.audience || "all"}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Announcement Details
        </Text>

        <Text style={styles.contentText}>
          {announcement.content || "No announcement content available."}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Additional Information
        </Text>

        <InfoRow
          icon="people-outline"
          label="Audience"
          value={announcement.audience || "Not specified"}
          styles={styles}
        />

        <InfoRow
          icon="checkmark-circle-outline"
          label="Status"
          value={announcement.status || "Not specified"}
          styles={styles}
        />

        <InfoRow
          icon="calendar-outline"
          label="Published Date"
          value={formatDate(announcement.published_at)}
          styles={styles}
        />

        <InfoRow
          icon="time-outline"
          label="Expiration Date"
          value={formatDate(announcement.expires_at)}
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
      color={stylesIconColor}
    />

    <View style={styles.infoText}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

// Uses the app's primary theme color for information icons.
const stylesIconColor = "#2563EB";

export default AnnouncementDetailsScreen;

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

    headerCard: {
      backgroundColor: "#123B70",
      padding: 20,
      borderRadius: 18,
      marginBottom: 16,
    },

    headerIcon: {
      width: 55,
      height: 55,
      borderRadius: 16,
      backgroundColor: "#FFFFFF25",
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 16,
    },

    headerLabel: {
      color: "#BFDBFE",
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 1,
    },

    title: {
      color: "#FFFFFF",
      fontSize: 22,
      fontWeight: "800",
      marginTop: 10,
      lineHeight: 30,
    },

    badgeRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 16,
    },

    statusBadge: {
      color: "#FFFFFF",
      backgroundColor: "#16A34A",
      overflow: "hidden",
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 20,
      fontSize: 11,
      fontWeight: "700",
      textTransform: "capitalize",
    },

    audienceBadge: {
      color: "#FFFFFF",
      backgroundColor: "#FFFFFF30",
      overflow: "hidden",
      paddingHorizontal: 11,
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

    contentText: {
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
      textTransform: "capitalize",
    },
  });