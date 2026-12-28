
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
  Modal,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import apiClient from "../../api/apiClient";

// ======================================
// API IMAGE URL CONFIGURATION
// ======================================

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  "http://localhost:5000/api";

const API_ORIGIN = API_BASE_URL
  .replace(/\/api\/?$/, "")
  .replace(/\/$/, "");

// Convert relative image paths into complete URLs.
const getImageUrl = (
  imageUrl?: string | null
): string | null => {
  if (!imageUrl || !imageUrl.trim()) {
    return null;
  }

  const value = imageUrl.trim();

  // Already a complete URL.
  if (/^https?:\/\//i.test(value)) {
    // Replace localhost with the configured API server.
    return value.replace(
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i,
      API_ORIGIN
    );
  }

  // Relative backend image path.
  return `${API_ORIGIN}/${value.replace(/^\/+/, "")}`;
};

// ======================================
// CLUB TYPE
// ======================================

interface Club {
  club_id: number | string;
  club_name: string;
  description: string | null;
  category: string | null;
  contact_email?: string | null;
  image_url: string | null;
  status: string;
}

// ======================================
// API RESPONSE TYPE
// ======================================

interface ClubsResponse {
  success: boolean;
  message: string;
  data: Club[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ======================================
// COLORS
// ======================================

const COLORS = {
  primary: "#17324D",
  background: "#F4F7FA",
  white: "#FFFFFF",
  text: "#243447",
  secondaryText: "#718096",
  border: "#E2E8F0",
  blue: "#2563EB",
  lightBlue: "#EFF6FF",
  green: "#15803D",
  lightGreen: "#DCFCE7",
  gray: "#64748B",
  red: "#DC2626",
};

// ======================================
// REUSABLE CLUB IMAGE
// ======================================

const ClubImage = ({
  imageUrl,
  style,
  placeholderHeight = 145,
}: {
  imageUrl?: string | null;
  style?: object;
  placeholderHeight?: number;
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  const imageUri = getImageUrl(imageUrl);

  if (!imageUri || imageFailed) {
    return (
      <View
        style={[
          styles.imagePlaceholder,
          { height: placeholderHeight },
          style,
        ]}
      >
        <Ionicons
          name="people-outline"
          size={42}
          color={COLORS.primary}
        />
        <Text style={styles.imagePlaceholderText}>
          Club image unavailable
        </Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri: imageUri }}
      style={style as any}
      resizeMode="cover"
      onError={(error) => {
        console.warn(
          "Club image failed to load:",
          imageUri,
          error.nativeEvent
        );
        setImageFailed(true);
      }}
    />
  );
};

// ======================================
// STAFF CLUBS SCREEN
// ======================================

const StaffClubsScreen = () => {
  const [clubs, setClubs] = useState<Club[]>([]);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState("All");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedClub, setSelectedClub] =
    useState<Club | null>(null);

  // ======================================
  // FETCH UNIVERSITY CLUBS
  // ======================================

  const fetchClubs = useCallback(async () => {
    try {
      setError("");

      const response =
        await apiClient.get<ClubsResponse>("/clubs", {
          params: {
            page: 1,
            limit: 100,
          },
        });

      if (response.data.success) {
        setClubs(response.data.data || []);
      } else {
        setError("Unable to retrieve university clubs.");
      }
    } catch (err: any) {
      console.error("Staff clubs error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load university clubs. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // ======================================
  // LOAD CLUBS
  // ======================================

  useEffect(() => {
    fetchClubs();
  }, [fetchClubs]);

  // ======================================
  // REFRESH
  // ======================================

  const handleRefresh = () => {
    setRefreshing(true);
    fetchClubs();
  };

  // ======================================
  // AVAILABLE CATEGORIES
  // ======================================

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(
        clubs
          .map((club) => club.category?.trim())
          .filter(
            (category): category is string =>
              Boolean(category)
          )
      )
    );

    return ["All", ...uniqueCategories.sort()];
  }, [clubs]);

  // ======================================
  // SEARCH AND FILTER
  // ======================================

  const filteredClubs = useMemo(() => {
    return clubs.filter((club) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        club.club_name.toLowerCase().includes(searchText) ||
        (club.description || "")
          .toLowerCase()
          .includes(searchText) ||
        (club.category || "")
          .toLowerCase()
          .includes(searchText);

      const matchesCategory =
        selectedCategory === "All" ||
        club.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [clubs, search, selectedCategory]);

  // ======================================
  // CLUB CARD
  // ======================================

  const renderClub = ({ item }: { item: Club }) => (
    <Pressable
      style={styles.clubCard}
      onPress={() => setSelectedClub(item)}
    >
      <ClubImage
        imageUrl={item.image_url}
        style={styles.clubImage}
        placeholderHeight={155}
      />

      <View style={styles.clubContent}>
        <View style={styles.clubTitleRow}>
          <Text style={styles.clubName} numberOfLines={2}>
            {item.club_name}
          </Text>

          <View style={styles.activeBadge}>
            <View style={styles.activeDot} />

            <Text style={styles.activeText}>
              {item.status || "Active"}
            </Text>
          </View>
        </View>

        <Text style={styles.categoryText}>
          {item.category || "General Club"}
        </Text>

        <Text style={styles.description} numberOfLines={3}>
          {item.description ||
            "No description available."}
        </Text>

        <View style={styles.cardFooter}>
          <Text style={styles.detailsText}>
            View details
          </Text>

          <Ionicons
            name="arrow-forward-circle"
            size={20}
            color={COLORS.primary}
          />
        </View>
      </View>
    </Pressable>
  );

  // ======================================
  // LOADING SCREEN
  // ======================================

  if (loading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />

        <Text style={styles.loadingText}>
          Loading university clubs...
        </Text>
      </SafeAreaView>
    );
  }

  // ======================================
  // MAIN UI
  // ======================================

 return (
  <SafeAreaView style={styles.container}>
    <ScrollView
      style={styles.mainScroll}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={true}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={[COLORS.primary]}
        />
      }
    >
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Ionicons name="people" size={28} color={COLORS.white} />
        </View>

        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>University Clubs</Text>
          <Text style={styles.headerSubtitle}>
            Explore clubs and campus communities
          </Text>
        </View>
      </View>

      {/* SUMMARY */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryIcon}>
          <Ionicons
            name="people-outline"
            size={25}
            color={COLORS.primary}
          />
        </View>

        <View>
          <Text style={styles.summaryNumber}>{clubs.length}</Text>
          <Text style={styles.summaryLabel}>
            Active University Clubs
          </Text>
        </View>
      </View>

      {/* SEARCH */}
      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={21}
          color={COLORS.gray}
        />

        <TextInput
          style={styles.searchInput}
          placeholder="Search clubs..."
          placeholderTextColor={COLORS.secondaryText}
          value={search}
          onChangeText={setSearch}
        />

        {search.length > 0 && (
          <Pressable onPress={() => setSearch("")}>
            <Ionicons
              name="close-circle"
              size={20}
              color={COLORS.gray}
            />
          </Pressable>
        )}
      </View>

      {/* CATEGORY FILTER */}
      <View style={styles.categorySection}>
        <Text style={[styles.sectionTitle, { marginLeft: 16 }]}>
          Categories
        </Text>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.categoryList}
          renderItem={({ item }) => {
            const active = selectedCategory === item;

            return (
              <Pressable
                onPress={() => setSelectedCategory(item)}
                style={[
                  styles.categoryButton,
                  active && styles.selectedCategoryButton,
                ]}
              >
                <Text
                  style={[
                    styles.categoryButtonText,
                    active && styles.selectedCategoryText,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      {/* AVAILABLE CLUBS */}
      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Available Clubs</Text>

        <Text style={styles.resultCount}>
          {filteredClubs.length} found
        </Text>
      </View>

      {/* ERROR */}
      {error ? (
        <View style={styles.emptyContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={45}
            color="#DC2626"
          />

          <Text style={styles.emptyTitle}>
            Unable to load clubs
          </Text>

          <Text style={styles.emptyMessage}>{error}</Text>

          <Pressable
            style={styles.retryButton}
            onPress={fetchClubs}
          >
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      ) : filteredClubs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons
            name="search-outline"
            size={45}
            color={COLORS.gray}
          />

          <Text style={styles.emptyTitle}>No clubs found</Text>

          <Text style={styles.emptyMessage}>
            Try another search or category.
          </Text>
        </View>
      ) : (
        <View style={styles.clubList}>
          {filteredClubs.map((club) => (
            <View key={String(club.club_id)}>
              {renderClub({ item: club })}
            </View>
          ))}
        </View>
      )}

      {/* BOTTOM SPACE */}
      <View style={{ height: 30 }} />
    </ScrollView>

    {/* CLUB DETAILS MODAL */}
    <Modal
      visible={selectedClub !== null}
      transparent
      animationType="slide"
      onRequestClose={() => setSelectedClub(null)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Club Details</Text>

            <Pressable onPress={() => setSelectedClub(null)}>
              <Ionicons
                name="close-circle"
                size={28}
                color={COLORS.gray}
              />
            </Pressable>
          </View>

          {selectedClub && (
            <>
              {selectedClub.image_url ? (
                <Image
                  source={{ uri: selectedClub.image_url }}
                  style={styles.modalImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.modalImagePlaceholder}>
                  <Ionicons
                    name="people-outline"
                    size={55}
                    color={COLORS.primary}
                  />
                </View>
              )}

              <Text style={styles.modalClubName}>
                {selectedClub.club_name}
              </Text>

              <Text style={styles.modalCategory}>
                {selectedClub.category || "General Club"}
              </Text>

              <Text style={styles.modalSectionTitle}>
                Description
              </Text>

              <Text style={styles.modalDescription}>
                {selectedClub.description ||
                  "No description available."}
              </Text>

              {selectedClub.contact_email && (
                <>
                  <Text style={styles.modalSectionTitle}>
                    Contact Email
                  </Text>

                  <Text style={styles.modalDescription}>
                    {selectedClub.contact_email}
                  </Text>
                </>
              )}

              <View style={styles.readOnlyNotice}>
                <Ionicons
                  name="information-circle-outline"
                  size={19}
                  color={COLORS.blue}
                />

                <Text style={styles.noticeText}>
                  This is a read-only club information screen.
                </Text>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  </SafeAreaView>
);
};

export default StaffClubsScreen;

// ======================================
// STYLES
// ======================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  mainScroll: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },

  loadingText: {
    marginTop: 12,
    color: COLORS.secondaryText,
    fontSize: 14,
  },

  // HEADER

  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 23,
    flexDirection: "row",
    alignItems: "center",
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },

  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },

  headerTextContainer: {
    marginLeft: 14,
    flex: 1,
  },

  headerTitle: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: "bold",
  },

  headerSubtitle: {
    color: "#D8E2EC",
    fontSize: 12,
    marginTop: 5,
  },

  // SUMMARY

  summaryCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
  },

  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.lightBlue,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },

  summaryNumber: {
    color: COLORS.primary,
    fontSize: 23,
    fontWeight: "bold",
  },

  summaryLabel: {
    color: COLORS.secondaryText,
    fontSize: 12,
    marginTop: 3,
  },

  // SEARCH

  searchContainer: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginTop: 16,
    paddingHorizontal: 14,
    height: 49,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    color: COLORS.text,
    fontSize: 14,
  },

  // CATEGORIES

  categorySection: {
    marginTop: 17,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
  },

  categoryList: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 5,
  },

  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 9,
  },

  selectedCategoryButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  categoryButtonText: {
    color: COLORS.secondaryText,
    fontSize: 12,
    fontWeight: "600",
  },

  selectedCategoryText: {
    color: COLORS.white,
  },

  // CLUB LIST

  listHeader: {
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  resultCount: {
    color: COLORS.secondaryText,
    fontSize: 12,
  },

  clubFlatList: {
    flex: 1,
  },

  clubList: {
    paddingHorizontal: 16,
    paddingBottom: 30,
    flexGrow: 1,
  },

  clubCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    marginBottom: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
  },

  clubImage: {
    width: "100%",
    height: 155,
    backgroundColor: "#E2E8F0",
  },

  imagePlaceholder: {
    width: "100%",
    backgroundColor: COLORS.lightBlue,
    justifyContent: "center",
    alignItems: "center",
  },

  imagePlaceholderText: {
    color: COLORS.secondaryText,
    fontSize: 11,
    marginTop: 7,
  },

  clubContent: {
    padding: 15,
  },

  clubTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  clubName: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "bold",
    flex: 1,
    marginRight: 8,
  },

  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
  },

  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.green,
    marginRight: 5,
  },

  activeText: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: "bold",
  },

  categoryText: {
    color: COLORS.blue,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 7,
  },

  description: {
    color: COLORS.secondaryText,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 12,
  },

  detailsText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "bold",
    marginRight: 7,
  },

  // EMPTY AND ERROR STATES

  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
    paddingVertical: 35,
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 12,
  },

  emptyMessage: {
    color: COLORS.secondaryText,
    fontSize: 13,
    textAlign: "center",
    marginTop: 7,
    lineHeight: 20,
  },

  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 9,
    marginTop: 15,
  },

  retryText: {
    color: COLORS.white,
    fontWeight: "bold",
  },

  // MODAL

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 18,
  },

  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 18,
    maxHeight: "85%",
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  modalTitle: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: "bold",
  },

  modalScroll: {
    flexGrow: 0,
  },

  modalScrollContent: {
    paddingBottom: 12,
  },

  modalImage: {
    width: "100%",
    height: 170,
    borderRadius: 12,
  },
modalImagePlaceholder: {
  height: 140,
  borderRadius: 12,
  backgroundColor: COLORS.lightBlue,
  alignItems: "center",
  justifyContent: "center",
},
  modalClubName: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 15,
  },

  modalCategory: {
    color: COLORS.blue,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 5,
  },

  modalSectionTitle: {
    color: COLORS.text,
    fontWeight: "bold",
    fontSize: 14,
    marginTop: 18,
    marginBottom: 7,
  },

  modalDescription: {
    color: COLORS.secondaryText,
    fontSize: 13,
    lineHeight: 21,
  },

  readOnlyNotice: {
    backgroundColor: COLORS.lightBlue,
    borderRadius: 10,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
  },

  noticeText: {
    color: COLORS.blue,
    fontSize: 12,
    marginLeft: 8,
    flex: 1,
  },
});
