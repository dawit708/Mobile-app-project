
import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { useTheme } from "../../context/ThemeContext";
import { adminClubApi } from "../../api/adminApi";

// ======================================
// TYPES
// ======================================

type ClubStatus = "active" | "inactive";

type StatusFilter = "all" | ClubStatus;

interface ClubItem {
  club_id: number;
  club_name: string;
  description?: string | null;
  category?: string | null;
  contact_email?: string | null;
  image_url?: string | null;
  status: ClubStatus;
  created_at?: string;
  updated_at?: string;
}

interface MembershipItem {
  membership_id: number;
  club_id: number;
  user_id: number;
  membership_status: string;
  joined_at?: string;
  full_name?: string;
  email?: string;
}

interface ClubForm {
  club_name: string;
  description: string;
  category: string;
  contact_email: string;
  image_url: string;
  status: ClubStatus;
}

// ======================================
// DEFAULT FORM
// ======================================

const EMPTY_FORM: ClubForm = {
  club_name: "",
  description: "",
  category: "",
  contact_email: "",
  image_url: "",
  status: "active",
};

// ======================================
// HELPERS
// ======================================

const showMessage = (title: string, message: string) => {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const getErrorMessage = (error: any): string => {
  const backend = error?.response?.data;

  if (Array.isArray(backend?.errors)) {
    return backend.errors
      .map((item: any) =>
        typeof item === "string"
          ? item
          : item.message || JSON.stringify(item)
      )
      .join("\n");
  }

  return (
    backend?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

// Admin list response:
// { success: true, message: "...", data: [...] }
const extractClubs = (response: any): ClubItem[] => {
  const result = response?.data?.data;

  return Array.isArray(result) ? result : [];
};

// Membership response:
// { success: true, message: "...", data: [...] }
const extractMemberships = (
  response: any
): MembershipItem[] => {
  const result = response?.data?.data;

  return Array.isArray(result) ? result : [];
};

const formatDate = (value?: string | null): string => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString();
};

// ======================================
// MAIN SCREEN
// ======================================

const ClubManagementScreen: React.FC = () => {
  const { colors } = useTheme();

  const styles = createStyles(colors);

  // ======================================
  // CLUB STATES
  // ======================================

  const [clubs, setClubs] = useState<ClubItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(
    null
  );

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [categoryFilter, setCategoryFilter] =
    useState("all");

  // ======================================
  // CLUB FORM STATES
  // ======================================

  const [clubModalVisible, setClubModalVisible] =
    useState(false);

  const [editingClub, setEditingClub] =
    useState<ClubItem | null>(null);

  const [form, setForm] = useState<ClubForm>(EMPTY_FORM);

  // ======================================
  // MEMBERSHIP STATES
  // ======================================

  const [membershipModalVisible, setMembershipModalVisible] =
    useState(false);

  const [selectedClub, setSelectedClub] =
    useState<ClubItem | null>(null);

  const [memberships, setMemberships] =
    useState<MembershipItem[]>([]);

  const [membershipLoading, setMembershipLoading] =
    useState(false);

  const [membershipActionId, setMembershipActionId] =
    useState<number | null>(null);

  // ======================================
  // LOAD CLUBS
  // ======================================

  const loadClubs = useCallback(async () => {
    try {
      const response = await adminClubApi.getAll();

      console.log("ADMIN CLUB RESPONSE:", response.data);

      const result = extractClubs(response);

      setClubs(result);
    } catch (error: any) {
      console.error(
        "LOAD CLUBS ERROR:",
        error?.response?.data || error
      );

      showMessage("Error", getErrorMessage(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadClubs();
  }, [loadClubs]);

  // ======================================
  // REFRESH
  // ======================================

  const onRefresh = () => {
    setRefreshing(true);
    void loadClubs();
  };

  // ======================================
  // UPDATE FORM
  // ======================================

  const updateField = (
    field: keyof ClubForm,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // ======================================
  // OPEN CREATE MODAL
  // ======================================

  const openCreateModal = () => {
    setEditingClub(null);
    setForm({ ...EMPTY_FORM });
    setClubModalVisible(true);
  };

  // ======================================
  // OPEN EDIT MODAL
  // ======================================

  const openEditModal = (club: ClubItem) => {
    // Use the club already loaded from /clubs/admin/all.
    // Do not use getById here because the backend's public
    // GET /clubs/:id endpoint only returns active clubs.

    setEditingClub(club);

    setForm({
      club_name: club.club_name || "",
      description: club.description || "",
      category: club.category || "",
      contact_email: club.contact_email || "",
      image_url: club.image_url || "",
      status: club.status || "active",
    });

    setClubModalVisible(true);
  };

  // ======================================
  // VALIDATION
  // ======================================

  const validateForm = (): boolean => {
    if (!form.club_name.trim()) {
      showMessage(
        "Required Field",
        "Please enter the club name."
      );

      return false;
    }

    if (form.contact_email.trim()) {
      const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(form.contact_email.trim())) {
        showMessage(
          "Invalid Email",
          "Please enter a valid contact email address."
        );

        return false;
      }
    }

    if (form.image_url.trim()) {
      if (
        !/^https?:\/\/\S+$/i.test(form.image_url.trim())
      ) {
        showMessage(
          "Invalid Image URL",
          "Please enter a valid HTTP or HTTPS image URL."
        );

        return false;
      }
    }

    return true;
  };

  // ======================================
  // CREATE / UPDATE CLUB
  // ======================================

  const handleSubmit = async () => {
    if (saving) return;

    if (!validateForm()) return;

    const payload = {
      club_name: form.club_name.trim(),

      description:
        form.description.trim() || undefined,

      category:
        form.category.trim() || undefined,

      contact_email:
        form.contact_email.trim() || undefined,

      image_url:
        form.image_url.trim() || undefined,

      status: form.status,
    };

    try {
      setSaving(true);

      let response;

      if (editingClub) {
        response = await adminClubApi.update(
          editingClub.club_id,
          payload
        );
      } else {
        response = await adminClubApi.create(payload);
      }

      const result = response.data;

      console.log("CLUB SAVE RESPONSE:", result);

      if (result?.success !== true) {
        throw new Error(
          result?.message || "Club operation failed."
        );
      }

      showMessage(
        "Success",
        result.message ||
          (editingClub
            ? "Club updated successfully."
            : "Club created successfully.")
      );

      setClubModalVisible(false);
      setEditingClub(null);
      setForm({ ...EMPTY_FORM });

      await loadClubs();
    } catch (error: any) {
      console.error(
        "SAVE CLUB ERROR:",
        error?.response?.data || error
      );

      showMessage(
        "Request Failed",
        getErrorMessage(error)
      );
    } finally {
      setSaving(false);
    }
  };

  // ======================================
  // DELETE CLUB
  // ======================================

  const handleDelete = (club: ClubItem) => {
    const id = club.club_id;

    if (deletingId !== null) return;

    const deleteClub = async () => {
      if (deletingId !== null) return;

      setDeletingId(id);

      try {
        const response = await adminClubApi.delete(id);

        const result = response.data;

        if (result?.success !== true) {
          throw new Error(
            result?.message || "Unable to delete club."
          );
        }

        setClubs((previous) =>
          previous.filter((item) => item.club_id !== id)
        );

        showMessage(
          "Success",
          result.message || "Club deleted successfully."
        );
      } catch (error: any) {
        console.error(
          "DELETE CLUB ERROR:",
          error?.response?.data || error
        );

        showMessage(
          "Delete Failed",
          getErrorMessage(error)
        );
      } finally {
        setDeletingId(null);
      }
    };

    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        `Are you sure you want to delete "${club.club_name}"?`
      );

      if (confirmed) {
        void deleteClub();
      }

      return;
    }

    Alert.alert(
      "Delete Club",
      `Are you sure you want to delete "${club.club_name}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => void deleteClub(),
        },
      ]
    );
  };

  // ======================================
  // LOAD MEMBERSHIPS
  // ======================================

  const loadMemberships = async (club: ClubItem) => {
    try {
      setMembershipLoading(true);

      const response = await adminClubApi.getMemberships(
        club.club_id
      );

      console.log(
        "CLUB MEMBERSHIPS RESPONSE:",
        response.data
      );

      setMemberships(extractMemberships(response));
    } catch (error: any) {
      console.error(
        "LOAD MEMBERSHIPS ERROR:",
        error?.response?.data || error
      );

      setMemberships([]);

      showMessage(
        "Membership Error",
        getErrorMessage(error)
      );
    } finally {
      setMembershipLoading(false);
    }
  };

  // ======================================
  // OPEN MEMBERSHIP MODAL
  // ======================================

  const openMembershipModal = async (club: ClubItem) => {
    setSelectedClub(club);
    setMemberships([]);
    setMembershipModalVisible(true);

    await loadMemberships(club);
  };

  // ======================================
  // APPROVE MEMBERSHIP
  // ======================================

  const handleApproveMembership = async (
    membership: MembershipItem
  ) => {
    if (membershipActionId !== null) return;

    if (membership.membership_status !== "pending") {
      return;
    }

    try {
      setMembershipActionId(membership.membership_id);

      const response =
        await adminClubApi.approveMembership(
          membership.membership_id
        );

      const result = response.data;

      if (result?.success !== true) {
        throw new Error(
          result?.message || "Unable to approve membership."
        );
      }

      showMessage(
        "Success",
        result.message || "Membership approved successfully."
      );

      if (selectedClub) {
        await loadMemberships(selectedClub);
      }
    } catch (error: any) {
      console.error(
        "APPROVE MEMBERSHIP ERROR:",
        error?.response?.data || error
      );

      showMessage(
        "Approval Failed",
        getErrorMessage(error)
      );
    } finally {
      setMembershipActionId(null);
    }
  };

  // ======================================
  // REJECT MEMBERSHIP
  // ======================================

  const handleRejectMembership = (
    membership: MembershipItem
  ) => {
    if (membershipActionId !== null) return;

    if (membership.membership_status !== "pending") {
      return;
    }

    const rejectRequest = async () => {
      if (membershipActionId !== null) return;

      try {
        setMembershipActionId(membership.membership_id);

        const response =
          await adminClubApi.rejectMembership(
            membership.membership_id
          );

        const result = response.data;

        if (result?.success !== true) {
          throw new Error(
            result?.message || "Unable to reject membership."
          );
        }

        showMessage(
          "Success",
          result.message ||
            "Membership request rejected and removed."
        );

        if (selectedClub) {
          await loadMemberships(selectedClub);
        }
      } catch (error: any) {
        console.error(
          "REJECT MEMBERSHIP ERROR:",
          error?.response?.data || error
        );

        showMessage(
          "Rejection Failed",
          getErrorMessage(error)
        );
      } finally {
        setMembershipActionId(null);
      }
    };

    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        "Are you sure you want to reject this membership request? The pending request will be removed."
      );

      if (confirmed) {
        void rejectRequest();
      }

      return;
    }

    Alert.alert(
      "Reject Membership",
      "This will remove the pending membership request. Continue?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Reject",
          style: "destructive",
          onPress: () => void rejectRequest(),
        },
      ]
    );
  };

  // ======================================
  // FILTER CLUBS
  // ======================================

  const categories = useMemo(() => {
    const values = clubs
      .map((club) => club.category?.trim())
      .filter((value): value is string => Boolean(value));

    return Array.from(new Set(values)).sort();
  }, [clubs]);

  const filteredClubs = useMemo(() => {
    return clubs.filter((club) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        club.club_name.toLowerCase().includes(searchText) ||
        (club.description || "").toLowerCase().includes(searchText) ||
        (club.category || "").toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" ||
        club.status === statusFilter;

      const matchesCategory =
        categoryFilter === "all" ||
        club.category === categoryFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory
      );
    });
  }, [clubs, search, statusFilter, categoryFilter]);

  // ======================================
  // SUMMARY
  // ======================================

  const activeCount = clubs.filter(
    (club) => club.status === "active"
  ).length;

  const inactiveCount = clubs.filter(
    (club) => club.status === "inactive"
  ).length;

  // ======================================
  // STATUS COLORS
  // ======================================

  const getStatusColor = (status: ClubStatus) => {
    return status === "active" ? "#16A34A" : "#DC2626";
  };

  // ======================================
  // INPUT COMPONENT
  // ======================================

  const renderInput = (
    label: string,
    field: keyof ClubForm,
    placeholder: string,
    options?: {
      multiline?: boolean;
      keyboardType?: "default" | "email-address" | "url";
      required?: boolean;
    }
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>
        {label}
        {options?.required ? " *" : ""}
      </Text>

      <TextInput
        value={form[field]}
        onChangeText={(value) => updateField(field, value)}
        placeholder={placeholder}
        placeholderTextColor={colors.secondaryText}
        style={[
          styles.input,
          options?.multiline && styles.multilineInput,
        ]}
        multiline={options?.multiline}
        keyboardType={options?.keyboardType || "default"}
        autoCapitalize={
          field === "contact_email" || field === "image_url"
            ? "none"
            : "sentences"
        }
      />
    </View>
  );

  // ======================================
  // CLUB CARD
  // ======================================

  const renderClub = (club: ClubItem) => {
    const isDeleting = deletingId === club.club_id;

    return (
      <View key={club.club_id} style={styles.clubCard}>
        <View style={styles.clubTop}>
          <View style={styles.clubIcon}>
            <Ionicons
              name="people-outline"
              size={25}
              color={colors.primary}
            />
          </View>

          <View style={styles.clubInfo}>
            <Text style={styles.clubTitle}>
              {club.club_name}
            </Text>

            <Text style={styles.clubCategory}>
              {club.category || "Uncategorized"}
            </Text>
          </View>

          <Text
            style={[
              styles.statusBadge,
              {
                backgroundColor: getStatusColor(club.status),
              },
            ]}
          >
            {club.status}
          </Text>
        </View>

        <Text style={styles.clubDescription}>
          {club.description || "No description available."}
        </Text>

        <View style={styles.clubDetails}>
          <Ionicons
            name="mail-outline"
            size={15}
            color={colors.secondaryText}
          />

          <Text style={styles.detailText}>
            {club.contact_email || "No contact email"}
          </Text>
        </View>

        <View style={styles.clubActions}>
          <Pressable
            style={styles.membershipButton}
            onPress={() => openMembershipModal(club)}
            disabled={deletingId !== null}
          >
            <Ionicons
              name="people"
              size={16}
              color="#FFFFFF"
            />

            <Text style={styles.actionButtonText}>
              Members
            </Text>
          </Pressable>

          <Pressable
            style={styles.editButton}
            onPress={() => openEditModal(club)}
            disabled={deletingId !== null}
          >
            <Ionicons
              name="create-outline"
              size={16}
              color="#FFFFFF"
            />

            <Text style={styles.actionButtonText}>
              Edit
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.deleteButton,
              isDeleting && { opacity: 0.6 },
            ]}
            onPress={() => handleDelete(club)}
            disabled={deletingId !== null}
          >
            {isDeleting ? (
              <ActivityIndicator
                size="small"
                color="#FFFFFF"
              />
            ) : (
              <Ionicons
                name="trash-outline"
                size={16}
                color="#FFFFFF"
              />
            )}

            <Text style={styles.actionButtonText}>
              {isDeleting ? "Deleting" : "Delete"}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  // ======================================
  // MEMBERSHIP CARD
  // ======================================

  const renderMembership = (
    membership: MembershipItem
  ) => {
    const isPending =
      membership.membership_status === "pending";

    const isBusy =
      membershipActionId === membership.membership_id;

    return (
      <View
        key={membership.membership_id}
        style={styles.membershipCard}
      >
        <View style={styles.membershipTop}>
          <View style={styles.memberIcon}>
            <Ionicons
              name="person-outline"
              size={22}
              color={colors.primary}
            />
          </View>

          <View style={styles.memberInfo}>
            <Text style={styles.memberName}>
              {membership.full_name ||
                `User #${membership.user_id}`}
            </Text>

            <Text style={styles.memberEmail}>
              {membership.email || "Email not available"}
            </Text>
          </View>

          <Text
            style={[
              styles.membershipStatus,
              {
                backgroundColor: isPending
                  ? "#D97706"
                  : "#16A34A",
              },
            ]}
          >
            {membership.membership_status}
          </Text>
        </View>

        <Text style={styles.memberDate}>
          Requested: {formatDate(membership.joined_at)}
        </Text>

        {isPending && (
          <View style={styles.membershipActions}>
            <Pressable
              style={[
                styles.approveButton,
                isBusy && { opacity: 0.6 },
              ]}
              disabled={membershipActionId !== null}
              onPress={() =>
                handleApproveMembership(membership)
              }
            >
              {isBusy ? (
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />
              ) : (
                <Ionicons
                  name="checkmark"
                  size={17}
                  color="#FFFFFF"
                />
              )}

              <Text style={styles.actionButtonText}>
                Approve
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.rejectButton,
                isBusy && { opacity: 0.6 },
              ]}
              disabled={membershipActionId !== null}
              onPress={() =>
                handleRejectMembership(membership)
              }
            >
              <Ionicons
                name="close"
                size={17}
                color="#FFFFFF"
              />

              <Text style={styles.actionButtonText}>
                Reject
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    );
  };

  // ======================================
  // MAIN UI
  // ======================================

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heading}>
              Club Management
            </Text>

            <Text style={styles.subtitle}>
              Manage university clubs and membership requests
            </Text>
          </View>

          <Pressable
            style={styles.addButton}
            onPress={openCreateModal}
          >
            <Ionicons
              name="add"
              size={21}
              color="#FFFFFF"
            />

            <Text style={styles.addButtonText}>
              Add Club
            </Text>
          </Pressable>
        </View>

        {/* SUMMARY */}

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Ionicons
              name="people-outline"
              size={23}
              color={colors.primary}
            />

            <Text style={styles.summaryNumber}>
              {clubs.length}
            </Text>

            <Text style={styles.summaryLabel}>
              Total Clubs
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Ionicons
              name="checkmark-circle-outline"
              size={23}
              color="#16A34A"
            />

            <Text style={styles.summaryNumber}>
              {activeCount}
            </Text>

            <Text style={styles.summaryLabel}>
              Active
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Ionicons
              name="pause-circle-outline"
              size={23}
              color="#DC2626"
            />

            <Text style={styles.summaryNumber}>
              {inactiveCount}
            </Text>

            <Text style={styles.summaryLabel}>
              Inactive
            </Text>
          </View>
        </View>

        {/* SEARCH */}

        <View style={styles.searchContainer}>
          <Ionicons
            name="search-outline"
            size={20}
            color={colors.secondaryText}
          />

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search club name, category..."
            placeholderTextColor={colors.secondaryText}
            style={styles.searchInput}
          />
        </View>

        {/* STATUS FILTER */}

        <Text style={styles.filterTitle}>
          Filter by status
        </Text>

        <View style={styles.filterRow}>
          {(
            ["all", "active", "inactive"] as StatusFilter[]
          ).map((status) => (
            <Pressable
              key={status}
              onPress={() => setStatusFilter(status)}
              style={[
                styles.filterChip,
                statusFilter === status &&
                  styles.selectedFilterChip,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  statusFilter === status &&
                    styles.selectedFilterText,
                ]}
              >
                {status}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* CATEGORY FILTER */}

        {categories.length > 0 && (
          <>
            <Text style={styles.filterTitle}>
              Filter by category
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryRow}
            >
              {["all", ...categories].map((category) => (
                <Pressable
                  key={category}
                  onPress={() => setCategoryFilter(category)}
                  style={[
                    styles.filterChip,
                    categoryFilter === category &&
                      styles.selectedFilterChip,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      categoryFilter === category &&
                        styles.selectedFilterText,
                    ]}
                  >
                    {category === "all" ? "All Categories" : category}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </>
        )}

        {/* CLUB LIST */}

        <Text style={styles.sectionTitle}>
          University Clubs ({filteredClubs.length})
        </Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginTop: 35 }}
          />
        ) : filteredClubs.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name="people-outline"
              size={48}
              color={colors.secondaryText}
            />

            <Text style={styles.emptyTitle}>
              No Clubs Found
            </Text>

            <Text style={styles.emptyDescription}>
              Create a new club or change your search and filters.
            </Text>
          </View>
        ) : (
          filteredClubs.map(renderClub)
        )}
      </ScrollView>

      {/* ======================================
          CREATE / EDIT CLUB MODAL
      ====================================== */}

      <Modal
        visible={clubModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => {
          if (!saving) setClubModalVisible(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingClub ? "Edit Club" : "Create Club"}
              </Text>

              <Pressable
                onPress={() => setClubModalVisible(false)}
                disabled={saving}
              >
                <Ionicons
                  name="close"
                  size={27}
                  color={colors.text}
                />
              </Pressable>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {renderInput(
                "Club Name",
                "club_name",
                "Enter club name",
                { required: true }
              )}

              {renderInput(
                "Description",
                "description",
                "Describe the club...",
                { multiline: true }
              )}

              {renderInput(
                "Category",
                "category",
                "Example: Technology, Sports, Arts"
              )}

              {renderInput(
                "Contact Email",
                "contact_email",
                "club@example.com",
                { keyboardType: "email-address" }
              )}

              {renderInput(
                "Image URL",
                "image_url",
                "https://example.com/club-image.jpg",
                { keyboardType: "url" }
              )}

              {/* STATUS */}

              <Text style={styles.inputLabel}>
                Club Status
              </Text>

              <View style={styles.statusOptions}>
                {(
                  ["active", "inactive"] as ClubStatus[]
                ).map((status) => (
                  <Pressable
                    key={status}
                    onPress={() =>
                      setForm((previous) => ({
                        ...previous,
                        status,
                      }))
                    }
                    style={[
                      styles.statusOption,
                      form.status === status &&
                        styles.selectedStatus,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusOptionText,
                        form.status === status &&
                          styles.selectedStatusText,
                      ]}
                    >
                      {status}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.helperText}>
                Active clubs are available to students. Inactive
                clubs remain visible in Admin Club Management.
              </Text>

              {/* SAVE */}

              <Pressable
                style={[
                  styles.saveButton,
                  saving && { opacity: 0.6 },
                ]}
                onPress={handleSubmit}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons
                      name="save-outline"
                      size={19}
                      color="#FFFFFF"
                    />

                    <Text style={styles.saveButtonText}>
                      {editingClub ? "Update Club" : "Create Club"}
                    </Text>
                  </>
                )}
              </Pressable>

              <View style={{ height: 20 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ======================================
          MEMBERSHIP MANAGEMENT MODAL
      ====================================== */}

      <Modal
        visible={membershipModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => {
          if (membershipActionId === null) {
            setMembershipModalVisible(false);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>
                  Club Memberships
                </Text>

                <Text style={styles.subtitle}>
                  {selectedClub?.club_name || ""}
                </Text>
              </View>

              <Pressable
                onPress={() => setMembershipModalVisible(false)}
                disabled={membershipActionId !== null}
              >
                <Ionicons
                  name="close"
                  size={27}
                  color={colors.text}
                />
              </Pressable>
            </View>

            {membershipLoading ? (
              <ActivityIndicator
                size="large"
                color={colors.primary}
                style={{ marginVertical: 35 }}
              />
            ) : memberships.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons
                  name="people-outline"
                  size={45}
                  color={colors.secondaryText}
                />

                <Text style={styles.emptyTitle}>
                  No Membership Requests
                </Text>

                <Text style={styles.emptyDescription}>
                  There are no membership records for this club.
                </Text>
              </View>
            ) : (
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {memberships.map(renderMembership)}
              </ScrollView>
            )}

            <Pressable
              style={styles.closeButton}
              onPress={() => setMembershipModalVisible(false)}
              disabled={membershipActionId !== null}
            >
              <Text style={styles.closeButtonText}>
                Close
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ClubManagementScreen;

// ======================================
// STYLES
// ======================================

const createStyles = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    content: {
      padding: 16,
      paddingBottom: 35,
    },

    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 20,
      gap: 10,
    },

    heading: {
      color: colors.text,
      fontSize: 21,
      fontWeight: "800",
    },

    subtitle: {
      color: colors.secondaryText,
      fontSize: 12,
      marginTop: 5,
    },

    addButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: 13,
      paddingVertical: 11,
      borderRadius: 10,
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
    },

    addButtonText: {
      color: "#FFFFFF",
      fontSize: 12,
      fontWeight: "700",
    },

    summaryRow: {
      flexDirection: "row",
      gap: 9,
      marginBottom: 20,
    },

    summaryCard: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 13,
      padding: 12,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
    },

    summaryNumber: {
      color: colors.text,
      fontSize: 21,
      fontWeight: "800",
      marginTop: 7,
    },

    summaryLabel: {
      color: colors.secondaryText,
      fontSize: 10,
      marginTop: 4,
      textAlign: "center",
    },

    searchContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 13,
      marginBottom: 17,
    },

    searchInput: {
      flex: 1,
      paddingVertical: 13,
      paddingHorizontal: 9,
      color: colors.text,
      fontSize: 13,
    },

    filterTitle: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
      marginBottom: 9,
    },

    filterRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginBottom: 16,
    },

    categoryRow: {
      gap: 8,
      paddingBottom: 15,
    },

    filterChip: {
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
      borderRadius: 20,
      paddingHorizontal: 13,
      paddingVertical: 8,
    },

    selectedFilterChip: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },

    filterText: {
      color: colors.text,
      fontSize: 11,
      fontWeight: "600",
      textTransform: "capitalize",
    },

    selectedFilterText: {
      color: "#FFFFFF",
    },

    sectionTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: "800",
      marginBottom: 13,
    },

    clubCard: {
      backgroundColor: colors.card,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 15,
      marginBottom: 13,
    },

    clubTop: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },

    clubIcon: {
      width: 43,
      height: 43,
      borderRadius: 12,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
    },

    clubInfo: {
      flex: 1,
    },

    clubTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "800",
    },

    clubCategory: {
      color: colors.secondaryText,
      fontSize: 11,
      marginTop: 4,
    },

    statusBadge: {
      color: "#FFFFFF",
      fontSize: 9,
      fontWeight: "800",
      textTransform: "capitalize",
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 20,
      overflow: "hidden",
    },

    clubDescription: {
      color: colors.secondaryText,
      fontSize: 12,
      lineHeight: 19,
      marginTop: 13,
    },

    clubDetails: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      marginTop: 12,
    },

    detailText: {
      color: colors.secondaryText,
      fontSize: 11,
      flex: 1,
    },

    clubActions: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 15,
    },

    membershipButton: {
      flex: 1,
      minWidth: 85,
      backgroundColor: "#7C3AED",
      borderRadius: 9,
      padding: 10,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 5,
    },

    editButton: {
      flex: 1,
      minWidth: 70,
      backgroundColor: "#2563EB",
      borderRadius: 9,
      padding: 10,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 5,
    },

    deleteButton: {
      flex: 1,
      minWidth: 75,
      backgroundColor: "#DC2626",
      borderRadius: 9,
      padding: 10,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 5,
    },

    actionButtonText: {
      color: "#FFFFFF",
      fontSize: 11,
      fontWeight: "700",
    },

    emptyState: {
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.card,
      borderRadius: 15,
      padding: 30,
      borderWidth: 1,
      borderColor: colors.border,
    },

    emptyTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "800",
      marginTop: 13,
    },

    emptyDescription: {
      color: colors.secondaryText,
      fontSize: 12,
      marginTop: 6,
      textAlign: "center",
      lineHeight: 18,
    },

    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.55)",
      justifyContent: "center",
      padding: 12,
    },

    modalContainer: {
      backgroundColor: colors.background,
      borderRadius: 18,
      padding: 18,
      maxHeight: "92%",
      width: "100%",
      maxWidth: 600,
      alignSelf: "center",
    },

    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 20,
      gap: 10,
    },

    modalTitle: {
      color: colors.text,
      fontSize: 19,
      fontWeight: "800",
    },

    inputGroup: {
      marginBottom: 15,
    },

    inputLabel: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "700",
      marginBottom: 8,
    },

    input: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 12,
      color: colors.text,
      fontSize: 13,
    },

    multilineInput: {
      minHeight: 95,
      textAlignVertical: "top",
    },

    statusOptions: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 10,
      marginBottom: 15,
    },

    statusOption: {
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 20,
    },

    selectedStatus: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },

    statusOptionText: {
      color: colors.text,
      fontSize: 11,
      fontWeight: "600",
      textTransform: "capitalize",
    },

    selectedStatusText: {
      color: "#FFFFFF",
    },

    helperText: {
      color: colors.secondaryText,
      fontSize: 11,
      lineHeight: 17,
      marginBottom: 16,
    },

    saveButton: {
      backgroundColor: colors.primary,
      borderRadius: 11,
      padding: 14,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 8,
      marginTop: 5,
    },

    saveButtonText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "800",
    },

    membershipCard: {
      backgroundColor: colors.card,
      borderRadius: 13,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 13,
      marginBottom: 12,
    },

    membershipTop: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
    },

    memberIcon: {
      width: 38,
      height: 38,
      borderRadius: 20,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
    },

    memberInfo: {
      flex: 1,
    },

    memberName: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "800",
    },

    memberEmail: {
      color: colors.secondaryText,
      fontSize: 10,
      marginTop: 4,
    },

    membershipStatus: {
      color: "#FFFFFF",
      fontSize: 9,
      fontWeight: "800",
      textTransform: "capitalize",
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: 20,
      overflow: "hidden",
    },

    memberDate: {
      color: colors.secondaryText,
      fontSize: 10,
      marginTop: 12,
    },

    membershipActions: {
      flexDirection: "row",
      gap: 9,
      marginTop: 13,
    },

    approveButton: {
      flex: 1,
      backgroundColor: "#16A34A",
      borderRadius: 9,
      padding: 10,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 5,
    },

    rejectButton: {
      flex: 1,
      backgroundColor: "#DC2626",
      borderRadius: 9,
      padding: 10,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 5,
    },

    closeButton: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      padding: 13,
      alignItems: "center",
      marginTop: 15,
    },

    closeButtonText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "800",
    },
  });
