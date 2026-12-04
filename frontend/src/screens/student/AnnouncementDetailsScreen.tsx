
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useSelector } from "react-redux";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { RootState } from "../../store/store";
import { RoleStackParamList } from "../../types/navigation.types";
import studentAnnouncementsApi, {
  Announcement,
} from "../../api/studentAnnouncementsApi";

import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";

type Props = NativeStackScreenProps<
  RoleStackParamList,
  "AnnouncementDetails"
>;

export default function AnnouncementDetailsScreen({
  route,
}: Props) {
  const { announcementId } = route.params;

  const accessToken = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  const [announcement, setAnnouncement] =
    useState<Announcement | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDetails = async () => {
      if (!accessToken) {
        setError("Please log in to view this announcement.");
        setLoading(false);
        return;
      }

      try {
        setError("");

        const result =
          await studentAnnouncementsApi.getAnnouncementById(
            accessToken,
            announcementId
          );

        if (active) {
          setAnnouncement(result);
        }
      } catch (err: any) {
        console.error(
          "Announcement details error:",
          err.response?.data || err.message
        );

        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load announcement details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDetails();

    return () => {
      active = false;
    };
  }, [accessToken, announcementId]);

  const formatDate = (date: string | null) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not specified";
    }

    return parsedDate.toLocaleString(undefined, {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />
        <Text style={styles.message}>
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
          size={45}
          color={COLORS.error}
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
      <View style={styles.banner}>
        <View style={styles.bannerIcon}>
          <Ionicons
            name="megaphone"
            size={30}
            color={COLORS.white}
          />
        </View>

        <Text style={styles.bannerLabel}>
          UNIVERSITY ANNOUNCEMENT
        </Text>
      </View>

      <View style={styles.article}>
        <Text style={styles.title}>
          {announcement.title}
        </Text>

        <View style={styles.metadata}>
          <Ionicons
            name="calendar-outline"
            size={17}
            color={COLORS.primary}
          />

          <Text style={styles.metadataText}>
            Published: {formatDate(announcement.published_at)}
          </Text>
        </View>

        <View style={styles.metadata}>
          <Ionicons
            name="people-outline"
            size={17}
            color={COLORS.primary}
          />

          <Text style={styles.metadataText}>
            Audience:{" "}
            {announcement.audience === "all"
              ? "All university members"
              : announcement.audience}
          </Text>
        </View>

        {announcement.expires_at && (
          <View style={styles.metadata}>
            <Ionicons
              name="time-outline"
              size={17}
              color={COLORS.primary}
            />

            <Text style={styles.metadataText}>
              Expires: {formatDate(announcement.expires_at)}
            </Text>
          </View>
        )}

        <View style={styles.divider} />

        <Text style={styles.contentLabel}>
          Announcement Details
        </Text>

        <Text style={styles.body}>
          {announcement.content}
        </Text>

        <View style={styles.footer}>
          <Ionicons
            name="information-circle-outline"
            size={18}
            color={COLORS.textSecondary}
          />

          <Text style={styles.footerText}>
            This announcement was provided by Injibara University.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    padding: SPACING.md,
    paddingBottom: 30,
  },

  banner: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    minHeight: 130,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  bannerIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  bannerLabel: {
    color: COLORS.white,
    fontWeight: "800",
    fontSize: 12,
    letterSpacing: 1,
  },

  article: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    marginTop: 16,
  },

  title: {
    fontSize: 23,
    fontWeight: "800",
    color: COLORS.textPrimary,
    lineHeight: 31,
    marginBottom: 17,
  },

  metadata: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 9,
  },

  metadataText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 18,
  },

  contentLabel: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginBottom: 12,
  },

  body: {
    fontSize: 15,
    lineHeight: 26,
    color: COLORS.textPrimary,
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 15,
    marginTop: 22,
  },

  footerText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
    padding: 25,
  },

  message: {
    color: COLORS.textSecondary,
    marginTop: 12,
  },

  errorText: {
    color: COLORS.error,
    textAlign: "center",
    marginTop: 12,
    lineHeight: 22,
  },
});
