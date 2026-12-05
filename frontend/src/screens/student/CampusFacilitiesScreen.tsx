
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
import { AxiosError } from "axios";

import apiClient from "../../api/apiClient";
import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";

// =====================================
// Types
// =====================================

interface Facility {
  facility_id: number | string;
  facility_name: string;
  description: string | null;
  category: string | null;
  building_name: string | null;
  location_description: string | null;
  latitude: number | null;
  longitude: number | null;
  contact_number: string | null;
  opening_hours: string | null;
  image_url: string | null;
  status: string;
}

interface FacilitiesResponse {
  success: boolean;
  message: string;
  data: Facility[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// =====================================
// Screen
// =====================================

const CampusFacilitiesScreen: React.FC = () => {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState("All");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [expandedFacilityId, setExpandedFacilityId] =
    useState<string | null>(null);

  // =====================================
  // Error message
  // =====================================

  const getErrorMessage = (err: unknown): string => {
    const axiosError =
      err as AxiosError<{ message?: string }>;

    return (
      axiosError.response?.data?.message ||
      axiosError.message ||
      "Unable to load campus facilities. Please try again."
    );
  };

  // =====================================
  // Fetch facilities
  // GET /api/facilities
  // =====================================

  const fetchFacilities = useCallback(async () => {
    try {
      setError("");

      const response =
        await apiClient.get<FacilitiesResponse>(
          "/facilities",
          {
            params: {
              page: 1,
              limit: 100,
            },
          }
        );

      if (response.data.success) {
        // Students see active facilities only.
        const activeFacilities = (
          response.data.data || []
        ).filter(
          (facility) =>
            facility.status?.toLowerCase() === "active"
        );

        setFacilities(activeFacilities);
      } else {
        setFacilities([]);
        setError(
          response.data.message ||
            "Unable to retrieve facilities."
        );
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, []);

  // =====================================
  // Load screen
  // =====================================

  const loadData = useCallback(async () => {
    try {
      await fetchFacilities();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchFacilities]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // =====================================
  // Refresh
  // =====================================

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, [loadData]);

  // =====================================
  // Categories
  // =====================================

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(
        facilities
          .map((facility) => facility.category?.trim())
          .filter(
            (category): category is string =>
              Boolean(category)
          )
      )
    );

    return ["All", ...uniqueCategories];
  }, [facilities]);

  // =====================================
  // Search and category filter
  // =====================================

  const filteredFacilities = useMemo(() => {
    return facilities.filter((facility) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        facility.facility_name
          .toLowerCase()
          .includes(searchText) ||
        (facility.description || "")
          .toLowerCase()
          .includes(searchText) ||
        (facility.building_name || "")
          .toLowerCase()
          .includes(searchText) ||
        (facility.location_description || "")
          .toLowerCase()
          .includes(searchText);

      const matchesCategory =
        selectedCategory === "All" ||
        facility.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [facilities, search, selectedCategory]);

  // =====================================
  // Check valid image URL
  // =====================================

  const hasValidImage = (imageUrl: string | null) => {
    return (
      !!imageUrl &&
      imageUrl !== "string" &&
      /^https?:\/\//i.test(imageUrl)
    );
  };

  // =====================================
  // Toggle facility details
  // =====================================

  const toggleDetails = (facilityId: number | string) => {
    const id = String(facilityId);

    setExpandedFacilityId((current) =>
      current === id ? null : id
    );
  };

  // =====================================
  // Render facility
  // =====================================

  const renderFacility = ({
    item,
  }: {
    item: Facility;
  }) => {
    const isExpanded =
      expandedFacilityId === String(item.facility_id);

    return (
      <View style={styles.facilityCard}>
        {hasValidImage(item.image_url) ? (
          <Image
            source={{ uri: item.image_url as string }}
            style={styles.facilityImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons
              name="business"
              size={43}
              color={COLORS.primary}
            />

            <Text style={styles.placeholderText}>
              Campus Facility
            </Text>
          </View>
        )}

        <View style={styles.cardContent}>
          {/* Facility heading */}

          <View style={styles.facilityHeader}>
            <View style={styles.titleContainer}>
              <Text style={styles.facilityName}>
                {item.facility_name}
              </Text>

              {!!item.category && (
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>
                    {item.category}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeText}>
                Active
              </Text>
            </View>
          </View>

          {/* Description */}

          <Text
            style={styles.description}
            numberOfLines={isExpanded ? undefined : 3}
          >
            {item.description ||
              "No description available for this facility."}
          </Text>

          {/* Building */}

          {!!item.building_name && (
            <View style={styles.infoRow}>
              <Ionicons
                name="business-outline"
                size={17}
                color={COLORS.primary}
              />

              <Text style={styles.infoText}>
                {item.building_name}
              </Text>
            </View>
          )}

          {/* Location */}

          {!!item.location_description && (
            <View style={styles.infoRow}>
              <Ionicons
                name="location-outline"
                size={17}
                color={COLORS.primary}
              />

              <Text style={styles.infoText}>
                {item.location_description}
              </Text>
            </View>
          )}

          {/* Opening hours */}

          {!!item.opening_hours && (
            <View style={styles.infoRow}>
              <Ionicons
                name="time-outline"
                size={17}
                color={COLORS.primary}
              />

              <Text style={styles.infoText}>
                {item.opening_hours}
              </Text>
            </View>
          )}

          {/* Expanded information */}

          {isExpanded && (
            <View style={styles.expandedSection}>
              <View style={styles.detailsDivider} />

              {!!item.contact_number && (
                <View style={styles.infoRow}>
                  <Ionicons
                    name="call-outline"
                    size={17}
                    color={COLORS.primary}
                  />

                  <Text style={styles.infoText}>
                    {item.contact_number}
                  </Text>
                </View>
              )}

              {item.latitude !== null &&
                item.longitude !== null && (
                  <View style={styles.infoRow}>
                    <Ionicons
                      name="navigate-outline"
                      size={17}
                      color={COLORS.primary}
                    />

                    <Text style={styles.infoText}>
                      Coordinates: {item.latitude},{" "}
                      {item.longitude}
                    </Text>
                  </View>
                )}
            </View>
          )}

          {/* Details button */}

          <TouchableOpacity
            style={styles.detailsButton}
            onPress={() =>
              toggleDetails(item.facility_id)
            }
            activeOpacity={0.75}
          >
            <Text style={styles.detailsButtonText}>
              {isExpanded
                ? "Show Less"
                : "View Details"}
            </Text>

            <Ionicons
              name={
                isExpanded
                  ? "chevron-up"
                  : "chevron-down"
              }
              size={17}
              color={COLORS.primary}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // =====================================
  // Initial loading
  // =====================================

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />

        <Text style={styles.loadingText}>
          Loading campus facilities...
        </Text>
      </View>
    );
  }

  // =====================================
  // Main screen
  // =====================================

  return (
    <View style={styles.container}>
      {/* Header */}

      <View style={styles.header}>
        <Text style={styles.heading}>
          Campus Facilities
        </Text>

        <Text style={styles.subtitle}>
          Explore university facilities and find the
          services available on campus.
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
          placeholder="Search facilities..."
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

      {/* Category filters */}

      <View style={styles.categorySection}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.categoryList}
          renderItem={({ item }) => {
            const selected =
              selectedCategory === item;

            return (
              <TouchableOpacity
                style={[
                  styles.categoryButton,
                  selected &&
                    styles.selectedCategoryButton,
                ]}
                onPress={() =>
                  setSelectedCategory(item)
                }
              >
                <Text
                  style={[
                    styles.categoryText,
                    selected &&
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
            size={20}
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

      {/* Results */}

      <View style={styles.resultsHeader}>
        <Text style={styles.resultsTitle}>
          Explore Facilities
        </Text>

        <Text style={styles.resultsCount}>
          {filteredFacilities.length} facilities
        </Text>
      </View>

      {/* Facility list */}

      <FlatList
        data={filteredFacilities}
        keyExtractor={(item) =>
          String(item.facility_id)
        }
        renderItem={renderFacility}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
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
              name="business-outline"
              size={55}
              color={COLORS.textSecondary}
            />

            <Text style={styles.emptyTitle}>
              No facilities found
            </Text>

            <Text style={styles.emptyDescription}>
              {search || selectedCategory !== "All"
                ? "Try another search or category."
                : "There are currently no active campus facilities available."}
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

// =====================================
// Styles
// =====================================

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
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: "#E4E8EF",
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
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

  categoryText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },

  selectedCategoryText: {
    color: "#FFFFFF",
  },

  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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

  facilityCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    marginBottom: SPACING.md,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E8ECF2",
  },

  facilityImage: {
    width: "100%",
    height: 165,
    backgroundColor: "#E8EDF5",
  },

  imagePlaceholder: {
    height: 135,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EAF1FC",
  },

  placeholderText: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.primary,
  },

  cardContent: {
    padding: SPACING.md,
  },

  facilityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },

  titleContainer: {
    flex: 1,
  },

  facilityName: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  categoryBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#EAF1FC",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 7,
  },

  categoryBadgeText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "700",
  },

  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E5F7EC",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 5,
  },

  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#168344",
  },

  activeText: {
    color: "#168344",
    fontSize: 11,
    fontWeight: "700",
  },

  description: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 21,
    marginTop: SPACING.md,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 12,
  },

  infoText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },

  expandedSection: {
    marginTop: SPACING.sm,
  },

  detailsDivider: {
    height: 1,
    backgroundColor: "#EEF0F4",
    marginTop: SPACING.sm,
    marginBottom: SPACING.xs,
  },

  detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderTopWidth: 1,
    borderTopColor: "#EEF0F4",
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
  },

  detailsButtonText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "700",
  },

  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
  },

  loadingText: {
    marginTop: SPACING.md,
    fontSize: 14,
    color: COLORS.textSecondary,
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
    flex: 1,
    fontSize: 12,
    color: "#C62828",
  },

  retryText: {
    color: "#C62828",
    fontSize: 12,
    fontWeight: "700",
  },

  emptyContainer: {
    flex: 1,
    minHeight: 250,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.lg,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },

  emptyDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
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
    fontSize: 13,
    fontWeight: "700",
  },
});

export default CampusFacilitiesScreen;
