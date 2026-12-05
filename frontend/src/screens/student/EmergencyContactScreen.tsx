
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  Linking,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import studentDashboardApi, {
  EmergencyContact,
} from "../../api/studentDashboardApi";

import { COLORS } from "../../theme/colors";

const EmergencyContactScreen: React.FC = () => {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // FETCH EMERGENCY CONTACTS
  const fetchContacts = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const contactList =
        await studentDashboardApi.getEmergencyContacts();

      setContacts(contactList);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Unable to load emergency contacts. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // LOAD CONTACTS WHEN SCREEN OPENS
  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  // SEARCH CONTACTS
  const filteredContacts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      return contacts;
    }

    return contacts.filter((contact) => {
      const searchableText = [
        contact.contact_name,
        contact.department,
        contact.phone_number,
        contact.email,
        contact.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(keyword);
    });
  }, [contacts, search]);

  // CALL CONTACT
  const callContact = async (phone: string) => {
    if (!phone) {
      Alert.alert("Phone unavailable", "No phone number is available.");
      return;
    }

    try {
      await Linking.openURL(`tel:${phone}`);
    } catch {
      Alert.alert(
        "Unable to make a call",
        "Your device could not open the phone application."
      );
    }
  };

  // EMAIL CONTACT
  const emailContact = async (email: string) => {
    if (!email) return;

    try {
      await Linking.openURL(`mailto:${email}`);
    } catch {
      Alert.alert(
        "Unable to open email",
        "Your device could not open an email application."
      );
    }
  };

  // CONTACT CARD
  const renderContact = ({
    item,
  }: {
    item: EmergencyContact;
  }) => {
    return (
      <View style={styles.card}>
        {/* CARD HEADER */}

        <View style={styles.cardHeader}>
          <View style={styles.iconContainer}>
            <Ionicons
              name="shield-checkmark-outline"
              size={26}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.contactInfo}>
            <Text style={styles.contactName}>
              {item.contact_name}
            </Text>

            <Text style={styles.department}>
              {item.department || "University Emergency Contact"}
            </Text>
          </View>

          <View style={styles.activeBadge}>
            <View style={styles.activeDot} />

            <Text style={styles.activeText}>
              Active
            </Text>
          </View>
        </View>

        {/* DESCRIPTION */}

        {item.description ? (
          <Text style={styles.description}>
            {item.description}
          </Text>
        ) : null}

        <View style={styles.divider} />

        {/* PHONE */}

        <View style={styles.detailRow}>
          <View style={styles.detailIcon}>
            <Ionicons
              name="call-outline"
              size={18}
              color={COLORS.primary}
            />
          </View>

          <Text style={styles.detailText}>
            {item.phone_number}
          </Text>
        </View>

        {/* EMAIL */}

        {item.email ? (
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons
                name="mail-outline"
                size={18}
                color={COLORS.primary}
              />
            </View>

            <Text style={styles.detailText}>
              {item.email}
            </Text>
          </View>
        ) : null}

        {/* ACTION BUTTONS */}

        <View style={styles.actionRow}>
          <Pressable
            style={({ pressed }) => [
              styles.callButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => callContact(item.phone_number)}
          >
            <Ionicons
              name="call"
              size={17}
              color="#FFFFFF"
            />

            <Text style={styles.callButtonText}>
              Call Now
            </Text>
          </Pressable>

          {item.email ? (
            <Pressable
              style={({ pressed }) => [
                styles.emailButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={() => emailContact(item.email!)}
            >
              <Ionicons
                name="mail-outline"
                size={17}
                color={COLORS.primary}
              />

              <Text style={styles.emailButtonText}>
                Email
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />

        <Text style={styles.loadingText}>
          Loading emergency contacts...
        </Text>
      </View>
    );
  }

  // ERROR SCREEN
  if (error && contacts.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name="cloud-offline-outline"
          size={50}
          color={COLORS.secondary}
        />

        <Text style={styles.errorTitle}>
          Something went wrong
        </Text>

        <Text style={styles.emptyDescription}>
          {error}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => fetchContacts()}
        >
          <Ionicons
            name="refresh"
            size={18}
            color="#FFFFFF"
          />

          <Text style={styles.retryText}>
            Try Again
          </Text>
        </Pressable>
      </View>
    );
  }

  // MAIN SCREEN
  return (
    <View style={styles.container}>
      <FlatList
        data={filteredContacts}
        keyExtractor={(item) => String(item.contact_id)}
        renderItem={renderContact}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"

        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchContacts(true)}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }

        ListHeaderComponent={
          <View>
            {/* HERO SECTION */}

            <View style={styles.hero}>
              <View style={styles.heroIcon}>
                <Ionicons
                  name="medical"
                  size={30}
                  color="#FFFFFF"
                />
              </View>

              <Text style={styles.heroTitle}>
                Emergency Contacts
              </Text>

              <Text style={styles.heroDescription}>
                Important university contacts are available
                whenever you need assistance.
              </Text>
            </View>

            {/* INFORMATION NOTICE */}

            <View style={styles.notice}>
              <Ionicons
                name="information-circle"
                size={22}
                color={COLORS.primary}
              />

              <Text style={styles.noticeText}>
                For urgent assistance, contact the appropriate
                university department directly.
              </Text>
            </View>

            {/* SEARCH */}

            <View style={styles.searchContainer}>
              <Ionicons
                name="search-outline"
                size={20}
                color={COLORS.secondary}
              />

              <TextInput
                style={styles.searchInput}
                placeholder="Search contacts..."
                placeholderTextColor={COLORS.secondary}
                value={search}
                onChangeText={setSearch}
                autoCapitalize="none"
              />

              {search.length > 0 && (
                <Pressable
                  onPress={() => setSearch("")}
                  hitSlop={10}
                >
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color={COLORS.secondary}
                  />
                </Pressable>
              )}
            </View>

            {/* SECTION TITLE */}

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Available Contacts
              </Text>

              <Text style={styles.countText}>
                {filteredContacts.length} contacts
              </Text>
            </View>
          </View>
        }

        // EMPTY STATE
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="people-outline"
              size={48}
              color={COLORS.secondary}
            />

            <Text style={styles.emptyTitle}>
              No contacts found
            </Text>

            <Text style={styles.emptyDescription}>
              {search
                ? "Try another search keyword."
                : "No emergency contacts are currently available."}
            </Text>
          </View>
        }

        ListFooterComponent={
          <View style={{ height: 20 }} />
        }
      />
    </View>
  );
};

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FC",
  },

  listContent: {
    padding: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },

  centerContainer: {
    flex: 1,
    backgroundColor: "#F4F7FC",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },

  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#64748B",
  },

  // HERO

  hero: {
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    padding: 22,
    marginBottom: 16,
  },

  heroIcon: {
    width: 52,
    height: 52,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  heroTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 8,
  },

  heroDescription: {
    fontSize: 13,
    lineHeight: 21,
    color: "#EAF1FF",
  },

  // NOTICE

  notice: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F0FF",
    padding: 13,
    borderRadius: 12,
    marginBottom: 17,
    gap: 9,
  },

  noticeText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: "#334155",
  },

  // SEARCH

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 20,
  },

  searchInput: {
    flex: 1,
    marginLeft: 9,
    fontSize: 14,
    color: "#1E293B",
  },

  // SECTION HEADER

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#1E293B",
  },

  countText: {
    fontSize: 12,
    color: "#64748B",
  },

  // CONTACT CARD

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E8EDF5",
    elevation: 2,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#EAF1FF",
    alignItems: "center",
    justifyContent: "center",
  },

  contactInfo: {
    flex: 1,
    marginLeft: 12,
  },

  contactName: {
    fontSize: 15,
    fontWeight: "800",
    color: "#1E293B",
  },

  department: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },

  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F8EF",
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#16A34A",
    marginRight: 5,
  },

  activeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#15803D",
  },

  description: {
    fontSize: 13,
    lineHeight: 20,
    color: "#64748B",
    marginTop: 14,
  },

  divider: {
    height: 1,
    backgroundColor: "#EDF0F5",
    marginVertical: 14,
  },

  // CONTACT DETAILS

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 11,
    gap: 10,
  },

  detailIcon: {
    width: 28,
    alignItems: "center",
  },

  detailText: {
    flex: 1,
    fontSize: 13,
    color: "#334155",
  },

  // BUTTONS

  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },

  callButton: {
    flex: 1,
    minHeight: 43,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  callButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  emailButton: {
    flex: 1,
    minHeight: 43,
    borderRadius: 10,
    backgroundColor: "#EAF1FF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  emailButtonText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "700",
  },

  buttonPressed: {
    opacity: 0.75,
  },

  // EMPTY STATE

  emptyContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E293B",
    marginTop: 12,
  },

  emptyDescription: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: 7,
    lineHeight: 20,
  },

  // ERROR STATE

  errorTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1E293B",
    marginTop: 14,
  },

  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 18,
  },

  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});

export default EmergencyContactScreen;
