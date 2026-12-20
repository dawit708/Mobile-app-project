
import React, { useCallback, useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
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
import type { AxiosError } from "axios";

import apiClient from "../../api/apiClient";
import { useTheme } from "../../context/ThemeContext";

// =====================================
// Types
// =====================================

type FacilityStatus = "active" | "inactive";
type StatusFilter = "all" | FacilityStatus;

interface Facility {
  facility_id: number;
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
  status: FacilityStatus;
  created_at?: string;
  updated_at?: string;
}

interface FacilityForm {
  facility_name: string;
  description: string;
  category: string;
  building_name: string;
  location_description: string;
  latitude: string;
  longitude: string;
  contact_number: string;
  opening_hours: string;
  image_url: string;
  status: FacilityStatus;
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

interface FacilityResponse {
  success: boolean;
  message: string;
  data?: Facility;
}

interface MessageResponse {
  success: boolean;
  message: string;
}

type PendingAction =
  | {
      type: "delete";
      facility: Facility;
    }
  | {
      type: "status";
      facility: Facility;
      nextStatus: FacilityStatus;
    };

const emptyForm: FacilityForm = {
  facility_name: "",
  description: "",
  category: "",
  building_name: "",
  location_description: "",
  latitude: "",
  longitude: "",
  contact_number: "",
  opening_hours: "",
  image_url: "",
  status: "active",
};

// =====================================
// Screen
// =====================================

const AdminFacilitiesScreen: React.FC = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const [facilities, setFacilities] = useState<Facility[]>([]);

  const [totalFacilities, setTotalFacilities] = useState(0);
  const [activeFacilities, setActiveFacilities] = useState(0);
  const [inactiveFacilities, setInactiveFacilities] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [categoryInput, setCategoryInput] = useState("");
  const [appliedCategory, setAppliedCategory] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [modalVisible, setModalVisible] = useState(false);
  const [editingFacility, setEditingFacility] =
    useState<Facility | null>(null);

  const [form, setForm] = useState<FacilityForm>(emptyForm);

  const [pendingAction, setPendingAction] =
    useState<PendingAction | null>(null);

  // =====================================
  // Error handling
  // =====================================

  const getErrorMessage = (err: unknown): string => {
    const axiosError = err as AxiosError<{
      message?: string;
      errors?: string[] | string;
    }>;

    const serverMessage = axiosError.response?.data?.message;
    const validationErrors = axiosError.response?.data?.errors;

    if (Array.isArray(validationErrors) && validationErrors.length) {
      return validationErrors.join("\n");
    }

    if (typeof validationErrors === "string") {
      return validationErrors;
    }

    return (
      serverMessage ||
      axiosError.message ||
      (err instanceof Error ? err.message : "") ||
      "Something went wrong. Please try again."
    );
  };

  const showSuccess = (message: string) => {
    setError("");
    setNotice(message);
  };

  const showError = (message: string) => {
    setNotice("");
    setError(message);
  };

  // =====================================
  // Load facilities and summary counts
  // =====================================

  const loadFacilities = useCallback(async () => {
    try {
      setError("");

      const params = {
        page: 1,
        limit: 100,
        ...(appliedSearch ? { search: appliedSearch } : {}),
        ...(appliedCategory ? { category: appliedCategory } : {}),
        ...(statusFilter !== "all" ? { status: statusFilter } : {}),
      };

      const [
        facilitiesResponse,
        totalResponse,
        activeResponse,
        inactiveResponse,
      ] = await Promise.all([
        apiClient.get<FacilitiesResponse>(
          "/facilities/admin/all",
          { params }
        ),

        apiClient.get<FacilitiesResponse>(
          "/facilities/admin/all",
          { params: { page: 1, limit: 1 } }
        ),

        apiClient.get<FacilitiesResponse>(
          "/facilities/admin/all",
          {
            params: {
              page: 1,
              limit: 1,
              status: "active",
            },
          }
        ),

        apiClient.get<FacilitiesResponse>(
          "/facilities/admin/all",
          {
            params: {
              page: 1,
              limit: 1,
              status: "inactive",
            },
          }
        ),
      ]);

      if (!facilitiesResponse.data.success) {
        throw new Error(
          facilitiesResponse.data.message ||
            "Unable to load facilities."
        );
      }

      setFacilities(facilitiesResponse.data.data || []);

      setTotalFacilities(
        totalResponse.data.pagination?.total ?? 0
      );

      setActiveFacilities(
        activeResponse.data.pagination?.total ?? 0
      );

      setInactiveFacilities(
        inactiveResponse.data.pagination?.total ?? 0
      );

      return true;
    } catch (err) {
      showError(getErrorMessage(err));
      return false;
    }
  }, [appliedSearch, appliedCategory, statusFilter]);

  const loadData = useCallback(async () => {
    try {
      await loadFacilities();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [loadFacilities]);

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
  // Search and filters
  // =====================================

  const handleSearch = () => {
    setAppliedSearch(searchInput.trim());
    setAppliedCategory(categoryInput.trim());
  };

  const clearFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setCategoryInput("");
    setAppliedCategory("");
    setStatusFilter("all");
  };

  // =====================================
  // Form helpers
  // =====================================

  const updateForm = <K extends keyof FacilityForm>(
    field: K,
    value: FacilityForm[K]
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const openCreateModal = () => {
    setEditingFacility(null);
    setForm({ ...emptyForm });
    setModalVisible(true);
    setNotice("");
    setError("");
  };

  const openEditModal = (facility: Facility) => {
    setEditingFacility(facility);

    setForm({
      facility_name: facility.facility_name || "",
      description: facility.description || "",
      category: facility.category || "",
      building_name: facility.building_name || "",
      location_description: facility.location_description || "",
      latitude:
        facility.latitude !== null
          ? String(facility.latitude)
          : "",
      longitude:
        facility.longitude !== null
          ? String(facility.longitude)
          : "",
      contact_number: facility.contact_number || "",
      opening_hours: facility.opening_hours || "",
      image_url: facility.image_url || "",
      status: facility.status,
    });

    setModalVisible(true);
    setNotice("");
    setError("");
  };

  const closeModal = () => {
    if (saving) return;

    setModalVisible(false);
    setEditingFacility(null);
    setForm({ ...emptyForm });
  };

  // =====================================
  // Build API payload
  // =====================================

  const buildPayload = () => {
    const latitude =
      form.latitude.trim() === ""
        ? null
        : Number(form.latitude);

    const longitude =
      form.longitude.trim() === ""
        ? null
        : Number(form.longitude);

    if (latitude !== null && !Number.isFinite(latitude)) {
      throw new Error("Latitude must be a valid number.");
    }

    if (longitude !== null && !Number.isFinite(longitude)) {
      throw new Error("Longitude must be a valid number.");
    }

    if ((latitude === null) !== (longitude === null)) {
      throw new Error(
        "Enter both latitude and longitude, or leave both empty."
      );
    }

    const imageUrl = form.image_url.trim();

    if (imageUrl && !/^https?:\/\/.+/i.test(imageUrl)) {
      throw new Error(
        "Image URL must start with http:// or https://."
      );
    }

    return {
      facility_name: form.facility_name.trim(),
      description: form.description.trim() || null,
      category: form.category.trim() || null,
      building_name: form.building_name.trim() || null,
      location_description:
        form.location_description.trim() || null,
      latitude,
      longitude,
      contact_number: form.contact_number.trim() || null,
      opening_hours: form.opening_hours.trim() || null,
      image_url: imageUrl || null,
      status: form.status,
    };
  };

  // =====================================
  // Create / Update facility
  // =====================================

  
const handleSave = async () => {
  if (!form.facility_name.trim()) {
    showError("Facility name is required.");
    return;
  }

  let payload;

  try {
    payload = buildPayload();
  } catch (err) {
    showError(
      err instanceof Error
        ? err.message
        : "Please check the form."
    );
    return;
  }

  try {
    setSaving(true);
    setError("");
    setNotice("");

    console.log("FACILITY PAYLOAD:", payload);

    if (editingFacility) {
      console.log(
        "UPDATING FACILITY ID:",
        editingFacility.facility_id
      );

      const response = await apiClient.put(
        `/facilities/${editingFacility.facility_id}`,
        payload
      );

      console.log("UPDATE RESPONSE:", response.data);

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Update failed."
        );
      }

      showSuccess("Facility updated successfully.");
    } else {
      console.log("CREATING FACILITY");

      const response = await apiClient.post(
        "/facilities",
        payload
      );

      console.log("CREATE RESPONSE:", response.data);

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Create failed."
        );
      }

      showSuccess("Facility created successfully.");
    }

    setModalVisible(false);
    setEditingFacility(null);
    setForm({ ...emptyForm });

    await loadFacilities();
  } catch (err) {
    console.log("SAVE ERROR:", err);

    showError(getErrorMessage(err));
  } finally {
    setSaving(false);
  }
};

  // =====================================
  // Open delete confirmation
  // =====================================

  const handleDelete = (facility: Facility) => {
    if (actionLoading) return;

    setPendingAction({
      type: "delete",
      facility,
    });
  };

  // =====================================
  // Open status confirmation
  // =====================================

  const handleToggleStatus = (facility: Facility) => {
    if (actionLoading) return;

    const nextStatus: FacilityStatus =
      facility.status === "active" ? "inactive" : "active";

    setPendingAction({
      type: "status",
      facility,
      nextStatus,
    });
  };

  // =====================================
  // Execute confirmed action
  // =====================================

  const executePendingAction = async () => {
    if (!pendingAction || actionLoading) return;

    const currentAction = pendingAction;
    const facilityId = currentAction.facility.facility_id;

    try {
      setActionLoading(true);
      setError("");
      setNotice("");

      if (currentAction.type === "delete") {
        const response = await apiClient.delete<MessageResponse>(
          `/facilities/${facilityId}`
        );

        if (!response.data.success) {
          throw new Error(
            response.data.message || "Failed to delete facility."
          );
        }

        setPendingAction(null);
        showSuccess("Facility deleted successfully.");
      } else {
        const response = await apiClient.put<FacilityResponse>(
          `/facilities/${facilityId}`,
          {
            status: currentAction.nextStatus,
          }
        );

        if (!response.data.success) {
          throw new Error(
            response.data.message ||
              "Unable to update facility status."
          );
        }

        setPendingAction(null);

        showSuccess(
          `Facility ${
            currentAction.nextStatus === "active"
              ? "activated"
              : "deactivated"
          } successfully.`
        );
      }

      await loadFacilities();
    } catch (err) {
      setPendingAction(null);
      showError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  // =====================================
  // Image validation
  // =====================================

  const hasValidImage = (imageUrl: string | null) => {
    return !!imageUrl && /^https?:\/\//i.test(imageUrl);
  };

  // =====================================
  // Reusable form input
  // =====================================

  const renderInput = (
    label: string,
    field: keyof FacilityForm,
    placeholder: string,
    multiline = false,
    keyboardType: "default" | "numeric" | "phone-pad" = "default"
  ) => (
    <View style={styles.formField}>
      <Text style={styles.inputLabel}>{label}</Text>

      <TextInput
        style={[
          styles.input,
          multiline && styles.multilineInput,
        ]}
        placeholder={placeholder}
        placeholderTextColor={colors.secondaryText}
        value={form[field] as string}
        onChangeText={(value) => updateForm(field, value)}
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        keyboardType={keyboardType}
        editable={!saving}
      />
    </View>
  );

  // =====================================
  // Render facility card
  // =====================================

  const renderFacility = ({ item }: { item: Facility }) => {
    const isActive = item.status === "active";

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
              name="business-outline"
              size={42}
              color={colors.primary}
            />
            <Text style={styles.placeholderText}>
              Campus Facility
            </Text>
          </View>
        )}

        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={styles.titleContainer}>
              <Text style={styles.facilityName}>
                {item.facility_name}
              </Text>

              {!!item.category && (
                <Text style={styles.categoryText}>
                  {item.category}
                </Text>
              )}
            </View>

            <View
              style={[
                styles.statusBadge,
                isActive ? styles.activeBadge : styles.inactiveBadge,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  { color: isActive ? "#168344" : "#B45309" },
                ]}
              >
                {item.status}
              </Text>
            </View>
          </View>

          <Text style={styles.description} numberOfLines={3}>
            {item.description || "No description available."}
          </Text>

          {!!item.building_name && (
            <View style={styles.infoRow}>
              <Ionicons
                name="business-outline"
                size={16}
                color={colors.primary}
              />
              <Text style={styles.infoText}>{item.building_name}</Text>
            </View>
          )}

          {!!item.location_description && (
            <View style={styles.infoRow}>
              <Ionicons
                name="location-outline"
                size={16}
                color={colors.primary}
              />
              <Text style={styles.infoText}>
                {item.location_description}
              </Text>
            </View>
          )}

          {!!item.opening_hours && (
            <View style={styles.infoRow}>
              <Ionicons
                name="time-outline"
                size={16}
                color={colors.primary}
              />
              <Text style={styles.infoText}>{item.opening_hours}</Text>
            </View>
          )}

          {!!item.contact_number && (
            <View style={styles.infoRow}>
              <Ionicons
                name="call-outline"
                size={16}
                color={colors.primary}
              />
              <Text style={styles.infoText}>
                {item.contact_number}
              </Text>
            </View>
          )}

          <View style={styles.cardActions}>
            <Pressable
              style={styles.editButton}
              onPress={() => openEditModal(item)}
              disabled={actionLoading}
            >
              <Ionicons
                name="create-outline"
                size={17}
                color={colors.primary}
              />
              <Text style={styles.editButtonText}>Edit</Text>
            </Pressable>

            <Pressable
              style={styles.statusButton}
              onPress={() => handleToggleStatus(item)}
              disabled={actionLoading}
            >
              <Ionicons
                name={
                  isActive
                    ? "pause-circle-outline"
                    : "play-circle-outline"
                }
                size={17}
                color={isActive ? "#B45309" : "#168344"}
              />
              <Text
                style={[
                  styles.actionText,
                  { color: isActive ? "#B45309" : "#168344" },
                ]}
              >
                {isActive ? "Deactivate" : "Activate"}
              </Text>
            </Pressable>

            <Pressable
              style={styles.deleteButton}
              onPress={() => handleDelete(item)}
              disabled={actionLoading}
            >
              <Ionicons
                name="trash-outline"
                size={17}
                color="#DC2626"
              />
              <Text style={styles.deleteButtonText}>Delete</Text>
            </Pressable>
          </View>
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
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>
          Loading facilities...
        </Text>
      </View>
    );
  }

  // =====================================
  // Main screen
  // =====================================

  return (
    <View style={styles.container}>
      <FlatList
        data={facilities}
        keyExtractor={(item) => String(item.facility_id)}
        renderItem={renderFacility}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <View style={styles.headerText}>
                <Text style={styles.heading}>
                  Facilities Management
                </Text>
                <Text style={styles.subtitle}>
                  Create, update and manage campus facilities.
                </Text>
              </View>

              <Pressable
                style={styles.addButton}
                onPress={openCreateModal}
              >
                <Ionicons name="add" size={22} color="#FFFFFF" />
                <Text style={styles.addButtonText}>Add</Text>
              </Pressable>
            </View>

            {/* Summary */}

            <View style={styles.summaryGrid}>
              <SummaryCard
                title="Total"
                value={totalFacilities}
                icon="business-outline"
                color="#2563EB"
                styles={styles}
              />

              <SummaryCard
                title="Active"
                value={activeFacilities}
                icon="checkmark-circle-outline"
                color="#168344"
                styles={styles}
              />

              <SummaryCard
                title="Inactive"
                value={inactiveFacilities}
                icon="pause-circle-outline"
                color="#B45309"
                styles={styles}
              />
            </View>

            {/* Feedback */}

            {!!notice && (
              <View style={styles.successContainer}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={20}
                  color="#168344"
                />
                <Text style={styles.successText}>{notice}</Text>
                <Pressable onPress={() => setNotice("")}>
                  <Ionicons name="close" size={18} color="#168344" />
                </Pressable>
              </View>
            )}

            {!!error && (
              <View style={styles.errorContainer}>
                <Ionicons
                  name="alert-circle-outline"
                  size={20}
                  color="#DC2626"
                />
                <Text style={styles.errorText}>{error}</Text>
                <Pressable onPress={() => setError("")}>
                  <Ionicons name="close" size={18} color="#DC2626" />
                </Pressable>
              </View>
            )}

            {/* Search */}

            <View style={styles.filterCard}>
              <Text style={styles.filterTitle}>
                Search and Filter
              </Text>

              <View style={styles.searchInputContainer}>
                <Ionicons
                  name="search-outline"
                  size={19}
                  color={colors.secondaryText}
                />

                <TextInput
                  style={styles.searchInput}
                  placeholder="Search facilities..."
                  placeholderTextColor={colors.secondaryText}
                  value={searchInput}
                  onChangeText={setSearchInput}
                  onSubmitEditing={handleSearch}
                  returnKeyType="search"
                />
              </View>

              <TextInput
                style={styles.filterInput}
                placeholder="Filter by category (e.g. Library)"
                placeholderTextColor={colors.secondaryText}
                value={categoryInput}
                onChangeText={setCategoryInput}
                onSubmitEditing={handleSearch}
              />

              <Pressable
                style={styles.applyFilterButton}
                onPress={handleSearch}
              >
                <Ionicons
                  name="filter-outline"
                  size={17}
                  color="#FFFFFF"
                />
                <Text style={styles.applyFilterText}>
                  Apply Filters
                </Text>
              </Pressable>

              <View style={styles.statusFilters}>
                {(["all", "active", "inactive"] as StatusFilter[]).map(
                  (status) => {
                    const selected = statusFilter === status;

                    return (
                      <Pressable
                        key={status}
                        onPress={() => setStatusFilter(status)}
                        style={[
                          styles.statusFilter,
                          selected && styles.selectedStatusFilter,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusFilterText,
                            selected &&
                              styles.selectedStatusFilterText,
                          ]}
                        >
                          {status === "all"
                            ? "All"
                            : status === "active"
                            ? "Active"
                            : "Inactive"}
                        </Text>
                      </Pressable>
                    );
                  }
                )}
              </View>

              {(appliedSearch ||
                appliedCategory ||
                statusFilter !== "all") && (
                <Pressable
                  style={styles.clearFiltersButton}
                  onPress={clearFilters}
                >
                  <Text style={styles.clearFiltersText}>
                    Clear all filters
                  </Text>
                </Pressable>
              )}
            </View>

            {/* Results */}

            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>All Facilities</Text>
              <Text style={styles.resultsCount}>
                {facilities.length} shown
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="business-outline"
              size={55}
              color={colors.secondaryText}
            />
            <Text style={styles.emptyTitle}>
              No facilities found
            </Text>
            <Text style={styles.emptyDescription}>
              Try changing your search or filters, or add a new facility.
            </Text>
          </View>
        }
      />

      {/* =====================================
          Delete / Status Confirmation Modal
      ===================================== */}

      <Modal
        visible={!!pendingAction}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!actionLoading) setPendingAction(null);
        }}
      >
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmContainer}>
            <View style={styles.confirmIconContainer}>
              <Ionicons
                name={
                  pendingAction?.type === "delete"
                    ? "trash-outline"
                    : "alert-circle-outline"
                }
                size={32}
                color={
                  pendingAction?.type === "delete"
                    ? "#DC2626"
                    : "#B45309"
                }
              />
            </View>

            <Text style={styles.confirmTitle}>
              {pendingAction?.type === "delete"
                ? "Delete Facility?"
                : "Change Facility Status?"}
            </Text>

            <Text style={styles.confirmMessage}>
              {pendingAction?.type === "delete"
                ? `Are you sure you want to permanently delete "${pendingAction.facility.facility_name}"? This action cannot be undone.`
                : `Are you sure you want to change "${pendingAction?.facility.facility_name}" to ${pendingAction?.type === "status" ? pendingAction.nextStatus : ""}?`}
            </Text>

            <View style={styles.confirmActions}>
              <Pressable
                style={styles.confirmCancelButton}
                onPress={() => setPendingAction(null)}
                disabled={actionLoading}
              >
                <Text style={styles.confirmCancelText}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.confirmButton,
                  pendingAction?.type === "delete"
                    ? styles.confirmDeleteButton
                    : styles.confirmStatusButton,
                  actionLoading && styles.disabledButton,
                ]}
                onPress={executePendingAction}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.confirmButtonText}>
                    {pendingAction?.type === "delete"
                      ? "Delete"
                      : "Confirm"}
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* =====================================
          Create / Edit Modal
      ===================================== */}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {editingFacility
                    ? "Edit Facility"
                    : "Add New Facility"}
                </Text>
                <Text style={styles.modalSubtitle}>
                  Enter the facility information below.
                </Text>
              </View>

              <Pressable
                onPress={closeModal}
                disabled={saving}
                style={styles.closeButton}
              >
                <Ionicons
                  name="close"
                  size={23}
                  color={colors.text}
                />
              </Pressable>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.formContent}
            >
              {renderInput(
                "Facility Name *",
                "facility_name",
                "Enter facility name"
              )}

              {renderInput(
                "Description",
                "description",
                "Describe this facility",
                true
              )}

              {renderInput(
                "Category",
                "category",
                "e.g. Library, Health, Sport"
              )}

              {renderInput(
                "Building Name",
                "building_name",
                "e.g. Block A"
              )}

              {renderInput(
                "Location Description",
                "location_description",
                "Describe the facility location"
              )}

              <View style={styles.twoColumnFields}>
                <View style={styles.halfField}>
                  {renderInput(
                    "Latitude",
                    "latitude",
                    "Latitude",
                    false,
                    "numeric"
                  )}
                </View>

                <View style={styles.halfField}>
                  {renderInput(
                    "Longitude",
                    "longitude",
                    "Longitude",
                    false,
                    "numeric"
                  )}
                </View>
              </View>

              {renderInput(
                "Contact Number",
                "contact_number",
                "Enter contact number",
                false,
                "phone-pad"
              )}

              {renderInput(
                "Opening Hours",
                "opening_hours",
                "e.g. Monday-Friday, 8 AM-5 PM"
              )}

              {renderInput(
                "Image URL",
                "image_url",
                "https://example.com/image.jpg"
              )}

              <Text style={styles.inputLabel}>
                Facility Status
              </Text>

              <View style={styles.formStatusRow}>
                {(["active", "inactive"] as FacilityStatus[]).map(
                  (status) => {
                    const selected = form.status === status;

                    return (
                      <Pressable
                        key={status}
                        onPress={() => updateForm("status", status)}
                        style={[
                          styles.formStatusButton,
                          selected && styles.formStatusSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.formStatusText,
                            selected && styles.formStatusSelectedText,
                          ]}
                        >
                          {status.toUpperCase()}
                        </Text>
                      </Pressable>
                    );
                  }
                )}
              </View>

              {!!error && (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <Pressable
                style={[
                  styles.saveButton,
                  saving && styles.disabledButton,
                ]}
                onPress={handleSave}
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
                      {editingFacility
                        ? "Update Facility"
                        : "Create Facility"}
                    </Text>
                  </>
                )}
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={closeModal}
                disabled={saving}
              >
                <Text style={styles.cancelButtonText}>
                  Cancel
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

// =====================================
// Summary Card
// =====================================

interface SummaryCardProps {
  title: string;
  value: number;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  styles: ReturnType<typeof createStyles>;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  icon,
  color,
  styles,
}) => (
  <View style={styles.summaryCard}>
    <Ionicons name={icon} size={23} color={color} />
    <Text style={styles.summaryValue}>{value}</Text>
    <Text style={styles.summaryTitle}>{title}</Text>
  </View>
);

export default AdminFacilitiesScreen;

// =====================================
// Styles
// =====================================

const createStyles = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    listContent: {
      padding: 16,
      paddingBottom: 35,
      flexGrow: 1,
    },

    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 18,
      gap: 10,
    },

    headerText: {
      flex: 1,
    },

    heading: {
      fontSize: 22,
      fontWeight: "800",
      color: colors.text,
    },

    subtitle: {
      fontSize: 12,
      lineHeight: 18,
      color: colors.secondaryText,
      marginTop: 5,
    },

    addButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.primary,
      paddingHorizontal: 13,
      paddingVertical: 11,
      borderRadius: 10,
      gap: 4,
    },

    addButtonText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "700",
    },

    summaryGrid: {
      flexDirection: "row",
      gap: 9,
      marginBottom: 18,
    },

    summaryCard: {
      flex: 1,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 13,
      paddingVertical: 13,
      paddingHorizontal: 8,
      alignItems: "center",
    },

    summaryValue: {
      fontSize: 22,
      fontWeight: "800",
      color: colors.text,
      marginTop: 7,
    },

    summaryTitle: {
      fontSize: 11,
      color: colors.secondaryText,
      marginTop: 3,
    },

    filterCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      padding: 13,
      marginBottom: 18,
    },

    filterTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "800",
      marginBottom: 11,
    },

    searchInputContainer: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      paddingHorizontal: 11,
      backgroundColor: colors.background,
    },

    searchInput: {
      flex: 1,
      height: 44,
      marginLeft: 8,
      color: colors.text,
      fontSize: 13,
    },

    filterInput: {
      height: 44,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      paddingHorizontal: 11,
      marginTop: 9,
      color: colors.text,
      backgroundColor: colors.background,
      fontSize: 13,
    },

    applyFilterButton: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.primary,
      padding: 11,
      borderRadius: 9,
      marginTop: 10,
      gap: 7,
    },

    applyFilterText: {
      color: "#FFFFFF",
      fontWeight: "700",
      fontSize: 13,
    },

    statusFilters: {
      flexDirection: "row",
      gap: 8,
      marginTop: 12,
    },

    statusFilter: {
      flex: 1,
      alignItems: "center",
      paddingVertical: 9,
      borderRadius: 9,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },

    selectedStatusFilter: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },

    statusFilterText: {
      color: colors.secondaryText,
      fontSize: 12,
      fontWeight: "700",
    },

    selectedStatusFilterText: {
      color: "#FFFFFF",
    },

    clearFiltersButton: {
      alignSelf: "flex-end",
      paddingTop: 11,
    },

    clearFiltersText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: "700",
    },

    resultsHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12,
    },

    resultsTitle: {
      fontSize: 17,
      fontWeight: "800",
      color: colors.text,
    },

    resultsCount: {
      color: colors.secondaryText,
      fontSize: 12,
    },

    facilityCard: {
      backgroundColor: colors.card,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
      marginBottom: 14,
    },

    facilityImage: {
      width: "100%",
      height: 155,
      backgroundColor: colors.background,
    },

    imagePlaceholder: {
      height: 125,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
    },

    placeholderText: {
      color: colors.secondaryText,
      fontSize: 12,
      marginTop: 6,
    },

    cardContent: {
      padding: 13,
    },

    cardHeader: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 8,
    },

    titleContainer: {
      flex: 1,
    },

    facilityName: {
      fontSize: 17,
      fontWeight: "800",
      color: colors.text,
    },

    categoryText: {
      fontSize: 12,
      color: colors.primary,
      marginTop: 5,
      fontWeight: "600",
    },

    statusBadge: {
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 6,
    },

    activeBadge: {
      backgroundColor: "#E5F7EC",
    },

    inactiveBadge: {
      backgroundColor: "#FEF3C7",
    },

    statusText: {
      fontSize: 10,
      fontWeight: "800",
      textTransform: "capitalize",
    },

    description: {
      color: colors.secondaryText,
      fontSize: 12,
      lineHeight: 19,
      marginTop: 11,
    },

    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 10,
    },

    infoText: {
      flex: 1,
      color: colors.secondaryText,
      fontSize: 12,
    },

    cardActions: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      borderTopWidth: 1,
      borderTopColor: colors.border,
      marginTop: 14,
      paddingTop: 12,
      gap: 7,
    },

    editButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingVertical: 7,
    },

    editButtonText: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: "700",
    },

    statusButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingVertical: 7,
    },

    actionText: {
      fontSize: 11,
      fontWeight: "700",
    },

    deleteButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingVertical: 7,
    },

    deleteButtonText: {
      color: "#DC2626",
      fontSize: 11,
      fontWeight: "700",
    },

    successContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      backgroundColor: "#E5F7EC",
      borderRadius: 9,
      padding: 11,
      marginBottom: 12,
    },

    successText: {
      flex: 1,
      color: "#168344",
      fontSize: 12,
      fontWeight: "600",
    },

    errorContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      backgroundColor: "#FEECEC",
      borderRadius: 9,
      padding: 11,
      marginBottom: 12,
    },

    errorText: {
      flex: 1,
      color: "#B91C1C",
      fontSize: 12,
    },

    emptyContainer: {
      alignItems: "center",
      justifyContent: "center",
      padding: 30,
      minHeight: 220,
    },

    emptyTitle: {
      fontSize: 17,
      fontWeight: "800",
      color: colors.text,
      marginTop: 12,
    },

    emptyDescription: {
      color: colors.secondaryText,
      fontSize: 12,
      textAlign: "center",
      lineHeight: 19,
      marginTop: 6,
    },

    centerContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
    },

    loadingText: {
      color: colors.secondaryText,
      marginTop: 12,
      fontSize: 13,
    },

    // Confirmation modal

    confirmOverlay: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: 20,
      backgroundColor: "rgba(0,0,0,0.55)",
    },

    confirmContainer: {
      width: "100%",
      maxWidth: 420,
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 22,
      alignItems: "center",
    },

    confirmIconContainer: {
      width: 62,
      height: 62,
      borderRadius: 31,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
      marginBottom: 14,
    },

    confirmTitle: {
      color: colors.text,
      fontSize: 19,
      fontWeight: "800",
      textAlign: "center",
    },

    confirmMessage: {
      color: colors.secondaryText,
      fontSize: 13,
      lineHeight: 21,
      textAlign: "center",
      marginTop: 10,
      marginBottom: 22,
    },

    confirmActions: {
      flexDirection: "row",
      width: "100%",
      gap: 10,
    },

    confirmCancelButton: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      minHeight: 45,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },

    confirmCancelText: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "700",
    },

    confirmButton: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      minHeight: 45,
      borderRadius: 10,
    },

    confirmDeleteButton: {
      backgroundColor: "#DC2626",
    },

    confirmStatusButton: {
      backgroundColor: colors.primary,
    },

    confirmButtonText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "800",
    },

    // Form modal

    modalOverlay: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: "rgba(0,0,0,0.5)",
    },

    modalContainer: {
      height: "92%",
      backgroundColor: colors.background,
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,
      paddingTop: 18,
    },

    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 18,
      paddingBottom: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    modalTitle: {
      fontSize: 19,
      fontWeight: "800",
      color: colors.text,
    },

    modalSubtitle: {
      color: colors.secondaryText,
      fontSize: 11,
      marginTop: 4,
    },

    closeButton: {
      padding: 5,
    },

    formContent: {
      padding: 18,
      paddingBottom: 35,
    },

    formField: {
      marginBottom: 14,
    },

    inputLabel: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "700",
      marginBottom: 7,
    },

    input: {
      minHeight: 45,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      paddingHorizontal: 12,
      color: colors.text,
      backgroundColor: colors.card,
      fontSize: 13,
    },

    multilineInput: {
      minHeight: 85,
      paddingTop: 11,
    },

    twoColumnFields: {
      flexDirection: "row",
      gap: 10,
    },

    halfField: {
      flex: 1,
    },

    formStatusRow: {
      flexDirection: "row",
      gap: 10,
      marginTop: 8,
      marginBottom: 20,
    },

    formStatusButton: {
      flex: 1,
      padding: 12,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      backgroundColor: colors.card,
    },

    formStatusSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.primary,
    },

    formStatusText: {
      color: colors.secondaryText,
      fontSize: 12,
      fontWeight: "800",
    },

    formStatusSelectedText: {
      color: "#FFFFFF",
    },

    saveButton: {
      minHeight: 48,
      borderRadius: 10,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 8,
    },

    saveButtonText: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "800",
    },

    disabledButton: {
      opacity: 0.6,
    },

    cancelButton: {
      alignItems: "center",
      padding: 13,
      marginTop: 5,
    },

    cancelButtonText: {
      color: colors.secondaryText,
      fontWeight: "700",
      fontSize: 13,
    },
  });
