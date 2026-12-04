
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useSelector } from "react-redux";
import { AxiosError } from "axios";

import apiClient from "../../api/apiClient";
import { RootState } from "../../store/store";
import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";

// ==============================
// Types
// ==============================

interface Club {
  club_id: number | string;
  club_name: string;
  description: string | null;
  category: string | null;
  image_url: string | null;
  status?: string;
}

type MembershipStatus = "pending" | "approved";

interface ClubMembership {
  membership_id: number | string;
  club_id: number | string;
  user_id: number | string;
  membership_status: MembershipStatus;
  joined_at: string;
  club_name: string;
  description: string | null;
  category: string | null;
  image_url: string | null;
  club_status: string;
}

interface ClubsResponse {
  success: boolean;
  message: string;
  data: Club[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface MembershipResponse {
  success: boolean;
  message: string;
  data: ClubMembership[];
}

interface JoinResponse {
  success: boolean;
  message: string;
  data?: ClubMembership;
}

// ==============================
// Component
// ==============================

const ClubsScreen: React.FC = () => {
  const accessToken = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  const [clubs, setClubs] = useState<Club[]>([]);
  const [memberships, setMemberships] = useState<ClubMembership[]>([]);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [joiningClubId, setJoiningClubId] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  // ==============================
  // Error handling
  // ==============================

  const getErrorMessage = (err: unknown): string => {
    const axiosError = err as AxiosError<{ message?: string }>;

    return (
      axiosError.response?.data?.message ||
      axiosError.message ||
      "Something went wrong. Please try again."
    );
  };

  // ==============================
  // Fetch all active clubs
  // GET /api/clubs
  // ==============================

  const fetchClubs = useCallback(async () => {
    const response = await apiClient.get<ClubsResponse>("/clubs", {
      params: {
        page: 1,
        limit: 100,
      },
    });

    setClubs(response.data.data || []);
  }, []);

  // ==============================
  // Fetch Student memberships
  // GET /api/clubs/my-memberships
  // ==============================

  const fetchMemberships = useCallback(async () => {
    if (!accessToken) {
      setMemberships([]);
      return;
    }

    const response = await apiClient.get<MembershipResponse>(
      "/clubs/my-memberships",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    setMemberships(response.data.data || []);
  }, [accessToken]);

  // ==============================
  // Load screen data
  // ==============================

  const loadData = useCallback(async () => {
    try {
      setError("");

      await Promise.all([
        fetchClubs(),
        fetchMemberships(),
      ]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchClubs, fetchMemberships]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ==============================
  // Refresh
  // ==============================

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, [loadData]);

  // ==============================
  // Categories
  // ==============================

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(
        clubs
          .map((club) => club.category?.trim())
          .filter((category): category is string =>
            Boolean(category)
          )
      )
    );

    return ["All", ...uniqueCategories];
  }, [clubs]);

  // ==============================
  // Membership lookup
  // ==============================

  const membershipMap = useMemo(() => {
    const map: Record<number, MembershipStatus> = {};

    memberships.forEach((membership) => {
      map[Number(membership.club_id)] =
        membership.membership_status;
    });

    return map;
  }, [memberships]);

  // ==============================
  // Search and filter
  // ==============================

  const filteredClubs = useMemo(() => {
    return clubs.filter((club) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        club.club_name.toLowerCase().includes(searchText) ||
        (club.description || "")
          .toLowerCase()
          .includes(searchText);

      const matchesCategory =
        selectedCategory === "All" ||
        club.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [clubs, search, selectedCategory]);

  // ==============================
  // Join club
  // POST /api/clubs/:id/join
  // ==============================

  const handleJoinClub = async (clubId: number | string) => {
    if (!accessToken) {
      setError("Please log in to request club membership.");
      return;
    }

    const numericClubId = Number(clubId);

    try {
      setJoiningClubId(numericClubId);
      setError("");
      setSuccessMessage("");

      const response = await apiClient.post<JoinResponse>(
        `/clubs/${numericClubId}/join`,
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.data.success) {
        setSuccessMessage(
          response.data.message ||
            "Membership request submitted successfully."
        );

        await fetchMemberships();
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setJoiningClubId(null);
    }
  };

  // ==============================
  // Membership status badge
  // ==============================

  const renderMembershipStatus = (
    status: MembershipStatus
  ) => {
    const isApproved = status === "approved";

    return (
      <View
        style={[
          styles.statusBadge,
          {
            backgroundColor: isApproved
              ? "#E5F7EC"
              : "#FFF3D6",
          },
        ]}
      >
        <Ionicons
          name={
            isApproved
              ? "checkmark-circle"
              : "time"
          }
          size={15}
          color={
            isApproved
              ? "#168344"
              : "#B7791F"
          }
        />

        <Text
          style={[
            styles.statusText,
            {
              color: isApproved
                ? "#168344"
                : "#B7791F",
            },
          ]}
        >
          {isApproved ? "Approved" : "Pending"}
        </Text>
      </View>
    );
  };

  // ==============================
  // Render club card
  // ==============================

  const renderClub = ({ item }: { item: Club }) => {
    const membershipStatus =
      membershipMap[Number(item.club_id)];

    const isJoining =
      joiningClubId === Number(item.club_id);

    return (
      <View style={styles.clubCard}>
        {item.image_url ? (
          <Image
            source={{ uri: item.image_url }}
            style={styles.clubImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons
              name="people"
              size={42}
              color={COLORS.primary}
            />
          </View>
        )}

        <View style={styles.clubContent}>
          <View style={styles.clubHeader}>
            <View style={styles.clubTitleContainer}>
              <Text style={styles.clubName}>
                {item.club_name}
              </Text>

              {!!item.category && (
                <Text style={styles.categoryText}>
                  {item.category}
                </Text>
              )}
            </View>

            {membershipStatus &&
              renderMembershipStatus(membershipStatus)}
          </View>

          <Text
            style={styles.clubDescription}
            numberOfLines={4}
          >
            {item.description ||
              "No description available for this club."}
          </Text>

          <View style={styles.clubFooter}>
            <View style={styles.clubInfo}>
              <Ionicons
                name="people-outline"
                size={16}
                color={COLORS.textSecondary}
              />

              <Text style={styles.clubInfoText}>
                University Club
              </Text>
            </View>

            {membershipStatus ? (
              <View style={styles.joinedButton}>
                <Ionicons
                  name={
                    membershipStatus === "approved"
                      ? "checkmark-circle"
                      : "time-outline"
                  }
                  size={17}
                  color={COLORS.primary}
                />

                <Text style={styles.joinedButtonText}>
                  {membershipStatus === "approved"
                    ? "Member"
                    : "Requested"}
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                style={[
                  styles.joinButton,
                  isJoining && styles.disabledButton,
                ]}
                onPress={() =>
                  handleJoinClub(item.club_id)
                }
                disabled={joiningClubId !== null}
                activeOpacity={0.8}
              >
                {isJoining ? (
                  <ActivityIndicator
                    size="small"
                    color="#FFFFFF"
                  />
                ) : (
                  <>
                    <Ionicons
                      name="add"
                      size={18}
                      color="#FFFFFF"
                    />

                    <Text style={styles.joinButtonText}>
                      Join Club
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  // ==============================
  // Initial loading
  // ==============================

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />

        <Text style={styles.loadingText}>
          Loading university clubs...
        </Text>
      </View>
    );
  }

  // ==============================
  // Main screen
  // ==============================

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>
          Student Clubs
        </Text>

        <Text style={styles.subtitle}>
          Discover clubs and become part of campus activities.
        </Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons
          name="search"
          size={21}
          color={COLORS.textSecondary}
        />

        <TextInput
          style={styles.searchInput}
          placeholder="Search clubs..."
          placeholderTextColor={COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
        />

        {search.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearch("")}
          >
            <Ionicons
              name="close-circle"
              size={20}
              color={COLORS.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Category filter */}
      <View style={styles.categorySection}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.categoryList}
          renderItem={({ item }) => {
            const isSelected =
              selectedCategory === item;

            return (
              <TouchableOpacity
                style={[
                  styles.categoryButton,
                  isSelected &&
                    styles.selectedCategoryButton,
                ]}
                onPress={() =>
                  setSelectedCategory(item)
                }
              >
                <Text
                  style={[
                    styles.categoryButtonText,
                    isSelected &&
                      styles.selectedCategoryText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Error */}
      {!!error && (
        <View style={styles.errorContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={19}
            color="#C62828"
          />

          <Text style={styles.errorText}>
            {error}
          </Text>

          <TouchableOpacity onPress={loadData}>
            <Text style={styles.retryText}>
              Retry
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Success */}
      {!!successMessage && (
        <View style={styles.successContainer}>
          <Ionicons
            name="checkmark-circle-outline"
            size={19}
            color="#168344"
          />

          <Text style={styles.successText}>
            {successMessage}
          </Text>
        </View>
      )}

      {/* Results header */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsTitle}>
          Explore Clubs
        </Text>

        <Text style={styles.resultsCount}>
          {filteredClubs.length} clubs
        </Text>
      </View>

      {/* Clubs list */}
      <FlatList
        data={filteredClubs}
        keyExtractor={(item) =>
          String(item.club_id)
        }
        renderItem={renderClub}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="people-outline"
              size={55}
              color={COLORS.textSecondary}
            />

            <Text style={styles.emptyTitle}>
              No clubs found
            </Text>

            <Text style={styles.emptyDescription}>
              {search || selectedCategory !== "All"
                ? "Try changing your search or category."
                : "There are currently no active clubs available."}
            </Text>

            {(search ||
              selectedCategory !== "All") && (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={() => {
                  setSearch("");
                  setSelectedCategory("All");
                }}
              >
                <Text style={styles.clearButtonText}>
                  Clear Filters
                </Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />
    </View>
  );
};

// ==============================
// Styles
// ==============================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
  },

  header: {
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },

  heading: {
    fontSize: 25,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 6,
    lineHeight: 21,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: SPACING.md,
    height: 50,
    borderWidth: 1,
    borderColor: "#E4E8EF",
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    color: COLORS.textPrimary,
    fontSize: 14,
  },

  categorySection: {
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },

  categoryList: {
    gap: 8,
    paddingVertical: 4,
  },

  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: "#E4E8EF",
  },

  selectedCategoryButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  categoryButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },

  selectedCategoryText: {
    color: "#FFFFFF",
  },

  resultsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },

  resultsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  resultsCount: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  listContent: {
    paddingBottom: 30,
    flexGrow: 1,
  },

  clubCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    marginBottom: SPACING.md,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E8ECF2",
  },

  clubImage: {
    width: "100%",
    height: 155,
    backgroundColor: "#E8EDF5",
  },

  imagePlaceholder: {
    height: 125,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EAF1FC",
  },

  clubContent: {
    padding: SPACING.md,
  },

  clubHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },

  clubTitleContainer: {
    flex: 1,
  },

  clubName: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  categoryText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 5,
  },

  clubDescription: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    marginTop: SPACING.sm,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },

  statusText: {
    fontSize: 11,
    fontWeight: "700",
  },

  clubFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: "#EEF0F4",
    gap: 8,
  },

  clubInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  clubInfoText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  joinButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  disabledButton: {
    opacity: 0.6,
  },

  joinButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 12,
  },

  joinedButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: "#EAF1FC",
  },

  joinedButtonText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },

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

  errorContainer: {
    backgroundColor: "#FDECEC",
    padding: SPACING.sm,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: SPACING.sm,
  },

  errorText: {
    color: "#C62828",
    flex: 1,
    fontSize: 12,
  },

  retryText: {
    color: "#C62828",
    fontWeight: "700",
    fontSize: 12,
  },

  successContainer: {
    backgroundColor: "#E5F7EC",
    padding: SPACING.sm,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: SPACING.sm,
  },

  successText: {
    color: "#168344",
    flex: 1,
    fontSize: 12,
  },

  emptyContainer: {
    flex: 1,
    minHeight: 250,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.lg,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },

  emptyDescription: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 7,
  },

  clearButton: {
    marginTop: SPACING.md,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 9,
    backgroundColor: COLORS.primary,
  },

  clearButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },
});

export default ClubsScreen;
