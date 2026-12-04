
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useSelector } from "react-redux";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { RootState } from "../../store/store";
import {
  RoleStackParamList,
} from "../../types/navigation.types";

import studentAnnouncementsApi, {
  Announcement,
} from "../../api/studentAnnouncementsApi";

import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";

type Props = NativeStackScreenProps<
  RoleStackParamList,
  "Announcements"
>;

export default function AnnouncementsScreen({
  navigation,
}: Props) {
  const accessToken = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  const [announcements, setAnnouncements] = useState<
    Announcement[]
  >([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadAnnouncements = useCallback(
    async (searchValue = "") => {
      if (!accessToken) {
        setError("Please log in to view announcements.");
        setLoading(false);
        setRefreshing(false);
        return;
      }

      try {
        setError("");

        const result =
          await studentAnnouncementsApi.getAnnouncements(
            accessToken,
            1,
            50,
            searchValue
          );

        setAnnouncements(result.items);
      } catch (err: any) {
        console.error(
          "Load announcements error:",
          err.response?.data || err.message
        );

        setError(
          err.response?.data?.message ||
            "Unable to load announcements. Please try again."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [accessToken]
  );

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  const handleSearch = () => {
    loadAnnouncements(search);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadAnnouncements(search);
  };

  const formatDate = (date: string | null) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const renderAnnouncement = ({
    item,
  }: {
    item: Announcement;
  }) => (
   <TouchableOpacity
  activeOpacity={0.8}
  style={styles.card}
  onPress={() =>
    navigation.navigate("AnnouncementDetails", {
      announcementId: item.announcement_id,
    })
  }
>
      <View style={styles.cardHeader}>
        <View style={styles.iconContainer}>
          <Ionicons
            name="megaphone-outline"
            size={23}
            color={COLORS.primary}
          />
        </View>

        <View style={styles.cardHeaderText}>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {item.title}
          </Text>

          <Text style={styles.date}>
            {formatDate(item.published_at)}
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={21}
          color={COLORS.textSecondary}
        />
      </View>

      <Text style={styles.description} numberOfLines={3}>
        {item.content}
      </Text>

      <View style={styles.cardFooter}>
        <Text style={styles.audience}>
          {item.audience === "all"
            ? "All university members"
            : "Students"}
        </Text>

        <Text style={styles.readMore}>
          Read details
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />
        <Text style={styles.loadingText}>
          Loading announcements...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.intro}>
        <Text style={styles.heading}>
          Campus Announcements
        </Text>

        <Text style={styles.subtitle}>
          Stay informed about important university updates.
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={21}
          color={COLORS.textSecondary}
        />

        <TextInput
          style={styles.searchInput}
          placeholder="Search announcements..."
          placeholderTextColor={COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />

        <TouchableOpacity onPress={handleSearch}>
          <Text style={styles.searchButton}>Search</Text>
        </TouchableOpacity>
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={35}
            color={COLORS.error}
          />

          <Text style={styles.errorText}>{error}</Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => {
              setLoading(true);
              loadAnnouncements(search);
            }}
          >
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={announcements}
          keyExtractor={(item) =>
            String(item.announcement_id)
          }
          renderItem={renderAnnouncement}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="megaphone-outline"
                size={48}
                color={COLORS.textSecondary}
              />

              <Text style={styles.emptyTitle}>
                No announcements found
              </Text>

              <Text style={styles.emptyDescription}>
                There are currently no announcements matching
                your search.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
  },

  intro: {
    marginBottom: SPACING.md,
  },

  heading: {
    fontSize: 23,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 5,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: SPACING.md,
    minHeight: 50,
  },

  searchInput: {
    flex: 1,
    marginHorizontal: 9,
    color: COLORS.textPrimary,
    fontSize: 14,
  },

  searchButton: {
    color: COLORS.primary,
    fontWeight: "700",
  },

  list: {
    paddingBottom: 25,
  },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 15,
    marginBottom: 13,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconContainer: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  cardHeaderText: {
    flex: 1,
  },

  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  date: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  description: {
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.textSecondary,
    marginTop: 13,
  },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  audience: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },

  readMore: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primary,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },

  loadingText: {
    marginTop: 12,
    color: COLORS.textSecondary,
  },

  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },

  errorText: {
    textAlign: "center",
    color: COLORS.error,
    marginTop: 12,
  },

  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 25,
    paddingVertical: 11,
    borderRadius: 9,
    marginTop: 15,
  },

  retryText: {
    color: COLORS.white,
    fontWeight: "700",
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 35,
  },

  emptyTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: "700",
    marginTop: 15,
  },

  emptyDescription: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: "center",
    marginTop: 7,
    lineHeight: 20,
  },
});
