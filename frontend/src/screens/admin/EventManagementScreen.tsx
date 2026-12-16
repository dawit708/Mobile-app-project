import React, { useCallback, useEffect, useState } from "react";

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
import { adminEventApi } from "../../api/adminApi";

// ======================================
// TYPES
// ======================================

type EventStatus =
  | "draft"
  | "published"
  | "cancelled"
  | "completed";

interface EventItem {
  event_id: number;
  title: string;
  description?: string | null;
  location?: string | null;
  start_date: string;
  end_date: string;
  registration_deadline?: string | null;
  capacity?: number | null;
  image_url?: string | null;
  status: EventStatus;
}

interface EventForm {
  title: string;
  description: string;
  location: string;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  capacity: string;
  imageUrl: string;
  status: EventStatus;
}

// ======================================
// DEFAULT FORM VALUES
// ======================================

const EMPTY_FORM: EventForm = {
  title: "",
  description: "",
  location: "",
  startDate: "2026-12-17T09:00",
  endDate: "2026-12-17T16:00",
  registrationDeadline: "2026-12-16T20:00",
  capacity: "100",
  imageUrl: "",
  status: "published",
};

// ======================================
// HELPER FUNCTIONS
// ======================================

// Display messages on Web and Mobile.
const showMessage = (title: string, message: string) => {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

// Convert API date to local date/time in YYYY-MM-DDTHH:mm format.
const toLocalInput = (value?: string | null): string => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const pad = (number: number) =>
    String(number).padStart(2, "0");

  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-` +
    `${pad(date.getDate())}T${pad(date.getHours())}:` +
    `${pad(date.getMinutes())}`
  );
};

// Safely parse a date input string (supports YYYY-MM-DDTHH:mm and ISO).
const parseDateInput = (value: string): Date => {
  const trimmed = value.trim();
  if (!trimmed) return new Date(NaN);

  // Normalize space separator to T
  const normalized = trimmed.includes(" ")
    ? trimmed.replace(" ", "T")
    : trimmed;

  const date = new Date(normalized);
  return date;
};

// Convert local date/time to ISO UTC.
const toISO = (value: string): string => {
  const date = parseDateInput(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Please enter a valid date and time.");
  }

  return date.toISOString();
};

// Backend uses event_id.
const getEventId = (event: EventItem) => event.event_id;

// Extract events from your actual backend response.
const extractEvents = (response: any): EventItem[] => {
  const result = response?.data?.data;

  return Array.isArray(result) ? result : [];
};

// Extract one event from your backend response.
const extractEvent = (response: any): EventItem | null => {
  const result = response?.data?.data;

  return result && typeof result === "object"
    ? result
    : null;
};

// Format date for display.
const formatDate = (value?: string | null) => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString();
};

// Extract backend error message.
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

// ======================================
// MAIN SCREEN
// ======================================

const EventManagementScreen: React.FC = () => {
  const { colors } = useTheme();

  const styles = createStyles(colors);

  // State
  const [events, setEvents] = useState<EventItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Tracks which event is currently being deleted
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [modalVisible, setModalVisible] = useState(false);

  const [editingEvent, setEditingEvent] =
    useState<EventItem | null>(null);

  const [form, setForm] = useState<EventForm>(EMPTY_FORM);

  const [search, setSearch] = useState("");

  // ======================================
  // LOAD EVENTS
  // ======================================

  const loadEvents = useCallback(async () => {
    try {
      const response = await adminEventApi.getAll();

      console.log("EVENTS LIST RESPONSE:", response.data);

      const result = extractEvents(response);

      setEvents(result);
    } catch (error: any) {
      console.error(
        "LOAD EVENTS ERROR:",
        error?.response?.data || error
      );

      showMessage("Error", getErrorMessage(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  // ======================================
  // REFRESH
  // ======================================

  const onRefresh = () => {
    setRefreshing(true);
    loadEvents();
  };

  // ======================================
  // UPDATE FORM
  // ======================================

  const updateField = (
    field: keyof EventForm,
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
    setEditingEvent(null);
    setForm({ ...EMPTY_FORM });
    setModalVisible(true);
  };

  // ======================================
  // OPEN EDIT MODAL
  // ======================================

  const openEditModal = async (event: EventItem) => {
    try {
      const id = getEventId(event);

      if (id == null) {
        showMessage("Error", "Event ID is missing.");
        return;
      }

      const response = await adminEventApi.getById(id);

      const latest = extractEvent(response);

      if (!latest) {
        showMessage(
          "Error",
          "Unable to retrieve event details."
        );
        return;
      }

      setEditingEvent(latest);

      setForm({
        title: latest.title || "",
        description: latest.description || "",
        location: latest.location || "",

        startDate: toLocalInput(latest.start_date),
        endDate: toLocalInput(latest.end_date),

        registrationDeadline: toLocalInput(
          latest.registration_deadline
        ),

        capacity:
          latest.capacity == null
            ? ""
            : String(latest.capacity),

        imageUrl: latest.image_url || "",
        status: latest.status || "draft",
      });

      setModalVisible(true);
    } catch (error: any) {
      console.error(
        "GET EVENT ERROR:",
        error?.response?.data || error
      );

      showMessage("Error", getErrorMessage(error));
    }
  };

  // ======================================
  // VALIDATION
  // ======================================

  const validateForm = (): boolean => {
    if (!form.title.trim()) {
      showMessage(
        "Required Field",
        "Please enter the event title."
      );
      return false;
    }

    if (!form.startDate.trim() || !form.endDate.trim()) {
      showMessage(
        "Required Fields",
        "Start date and end date are required. Use format YYYY-MM-DDTHH:mm."
      );
      return false;
    }

    const start = parseDateInput(form.startDate);
    const end = parseDateInput(form.endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime())
    ) {
      showMessage(
        "Invalid Date",
        "Please enter valid start and end dates in format YYYY-MM-DDTHH:mm (e.g. 2026-12-17T09:00)."
      );
      return false;
    }

    // New events must start in the future.
    if (!editingEvent && start <= new Date()) {
      showMessage(
        "Invalid Start Time",
        "A new event must start in the future."
      );
      return false;
    }

    if (end <= start) {
      showMessage(
        "Invalid End Time",
        "End date and time must be later than start date and time."
      );
      return false;
    }

    // Registration deadline.
    if (form.registrationDeadline.trim()) {
      const deadline = parseDateInput(
        form.registrationDeadline
      );

      if (Number.isNaN(deadline.getTime())) {
        showMessage(
          "Invalid Deadline",
          "Please enter a valid registration deadline in format YYYY-MM-DDTHH:mm."
        );
        return false;
      }

      if (deadline > start) {
        showMessage(
          "Invalid Deadline",
          "Registration deadline must be before or at the event start."
        );
        return false;
      }
    }

    // Capacity.
    if (form.capacity.trim() !== "") {
      const capacity = Number(form.capacity);

      if (
        !Number.isSafeInteger(capacity) ||
        capacity <= 0
      ) {
        showMessage(
          "Invalid Capacity",
          "Capacity must be a positive whole number."
        );
        return false;
      }
    }

    // Image URL.
    if (
      form.imageUrl.trim() &&
      !/^https?:\/\/\S+$/i.test(form.imageUrl.trim())
    ) {
      showMessage(
        "Invalid Image URL",
        "Please enter a valid HTTP or HTTPS image URL."
      );
      return false;
    }

    return true;
  };

  // ======================================
  // CREATE / UPDATE EVENT
  // ======================================

  const handleSubmit = async () => {
    if (saving) return;

    if (!validateForm()) return;

    let payload;

    try {
      payload = {
        title: form.title.trim(),

        description:
          form.description.trim() || undefined,

        location:
          form.location.trim() || undefined,

        start_date: toISO(form.startDate),

        end_date: toISO(form.endDate),

        registration_deadline:
          form.registrationDeadline.trim()
            ? toISO(form.registrationDeadline)
            : null,

        capacity:
          form.capacity.trim()
            ? Number(form.capacity)
            : null,

        image_url: form.imageUrl.trim() || null,

        status: form.status,
      };
    } catch (error: any) {
      showMessage(
        "Invalid Date",
        error?.message || "Please check your date fields."
      );
      return;
    }

    try {
      setSaving(true);

      let response;

      if (editingEvent) {
        const id = getEventId(editingEvent);

        if (id == null) {
          throw new Error("Event ID is missing.");
        }

        response = await adminEventApi.update(id, payload);
      } else {
        response = await adminEventApi.create(payload);
      }

      const result = response.data;

      console.log("EVENT SAVE RESPONSE:", result);

      if (result?.success !== true) {
        throw new Error(
          result?.message || "Event operation failed."
        );
      }

      showMessage(
        "Success",
        result.message ||
          (editingEvent
            ? "Event updated successfully."
            : "Event created successfully.")
      );

      setModalVisible(false);
      setEditingEvent(null);
      setForm({ ...EMPTY_FORM });

      await loadEvents();
    } catch (error: any) {
      console.error(
        "EVENT SAVE ERROR:",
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
  // DELETE EVENT
  // ======================================

// ======================================
// DELETE EVENT
// ======================================

const handleDelete = (event: EventItem) => {
  const id = getEventId(event);

  if (id == null) {
    showMessage("Error", "Event ID is missing.");
    return;
  }

  if (deletingId !== null) {
    return;
  }

  const deleteEvent = async () => {
    if (deletingId !== null) return;

    setDeletingId(id);

    try {
      // Use the exact method defined in adminApi.ts
      const response = await adminEventApi.delete(id);

      const result = response.data;

      if (result?.success !== true) {
        throw new Error(
          result?.message || "Unable to delete event."
        );
      }

      // Remove the deleted event from the screen
      setEvents((previous) =>
        previous.filter(
          (item) => getEventId(item) !== id
        )
      );

      showMessage(
        "Success",
        result.message || "Event deleted successfully."
      );
    } catch (error: any) {
      console.error(
        "DELETE EVENT ERROR:",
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
      `Are you sure you want to delete "${event.title}"?`
    );

    if (confirmed) {
      void deleteEvent();
    }

    return;
  }

  Alert.alert(
    "Delete Event",
    `Are you sure you want to delete "${event.title}"?`,
    [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => void deleteEvent(),
      },
    ]
  );
};

  // ======================================
  // FILTER EVENTS
  // ======================================

  const filteredEvents = events.filter((event) =>
    event.title
      ?.toLowerCase()
      .includes(search.toLowerCase())
  );

  const publishedCount = events.filter(
    (event) => event.status === "published"
  ).length;

  const draftCount = events.filter(
    (event) => event.status === "draft"
  ).length;

  // ======================================
  // STATUS COLOR
  // ======================================

  const statusColor = (status: EventStatus) => {
    switch (status) {
      case "published":
        return "#16A34A";

      case "draft":
        return "#D97706";

      case "cancelled":
        return "#DC2626";

      case "completed":
        return "#2563EB";

      default:
        return colors.primary;
    }
  };

  // ======================================
  // EVENT CARD
  // ======================================

  const renderEvent = (event: EventItem) => {
    const id = getEventId(event);
    const isDeleting = deletingId === id;

    return (
      <View key={String(id)} style={styles.eventCard}>
        <View style={styles.eventTop}>
          <View style={styles.eventIcon}>
            <Ionicons
              name="calendar-outline"
              size={24}
              color={colors.primary}
            />
          </View>

          <View style={styles.eventInfo}>
            <Text style={styles.eventTitle}>
              {event.title}
            </Text>

            <Text style={styles.eventLocation}>
              {event.location || "Location not specified"}
            </Text>
          </View>

          <Text
            style={[
              styles.statusBadge,
              {
                backgroundColor: statusColor(event.status),
              },
            ]}
          >
            {event.status}
          </Text>
        </View>

        <View style={styles.eventDateRow}>
          <Ionicons
            name="time-outline"
            size={16}
            color={colors.secondaryText}
          />

          <Text style={styles.eventDate}>
            {formatDate(event.start_date)}
          </Text>
        </View>

        <View style={styles.eventActions}>
          <Pressable
            style={[
              styles.editButton,
              deletingId !== null && { opacity: 0.6 },
            ]}
            onPress={() => openEditModal(event)}
            disabled={deletingId !== null}
          >
            <Ionicons
              name="create-outline"
              size={17}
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
            onPress={() => handleDelete(event)}
            disabled={deletingId !== null}
          >
            {isDeleting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Ionicons
                name="trash-outline"
                size={17}
                color="#FFFFFF"
              />
            )}

            <Text style={styles.actionButtonText}>
              {isDeleting ? "Deleting..." : "Delete"}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  // ======================================
  // INPUT COMPONENT
  // ======================================

  const renderInput = (
    label: string,
    field: keyof EventForm,
    placeholder: string,
    options?: {
      multiline?: boolean;
      keyboardType?: "default" | "numeric" | "url";
      required?: boolean;
    }
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>
        {label}
        {options?.required ? " *" : ""}
      </Text>

      <TextInput
        value={form[field] as string}
        onChangeText={(value) =>
          updateField(field, value)
        }
        placeholder={placeholder}
        placeholderTextColor={colors.secondaryText}
        style={[
          styles.input,
          options?.multiline && styles.multilineInput,
        ]}
        multiline={options?.multiline}
        keyboardType={options?.keyboardType || "default"}
        autoCapitalize="sentences"
      />
    </View>
  );

  // ======================================
  // DATE INPUT COMPONENT (Web uses datetime-local)
  // ======================================

  const renderDateInput = (
    label: string,
    field: "startDate" | "endDate" | "registrationDeadline",
    required?: boolean
  ) => {
    if (Platform.OS === "web") {
      return (
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>
            {label}
            {required ? " *" : ""}
          </Text>

          {React.createElement("input", {
            type: "datetime-local",
            value: form[field],
            onChange: (event: any) =>
              updateField(field, event.target.value),
            style: {
              backgroundColor: colors.card,
              border: `1px solid ${colors.border}`,
              borderRadius: 10,
              padding: "11px 12px",
              color: colors.text,
              fontSize: 13,
              width: "100%",
              boxSizing: "border-box",
            },
          })}
        </View>
      );
    }

    return renderInput(
      label,
      field,
      "YYYY-MM-DDTHH:mm",
      { required }
    );
  };

  // ======================================
  // UI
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
          <View>
            <Text style={styles.heading}>
              Event Management
            </Text>

            <Text style={styles.subtitle}>
              Manage university campus events
            </Text>
          </View>

          <Pressable
            style={styles.addButton}
            onPress={openCreateModal}
          >
            <Ionicons
              name="add"
              size={22}
              color="#FFFFFF"
            />

            <Text style={styles.addButtonText}>
              Add Event
            </Text>
          </Pressable>
        </View>

        {/* SUMMARY */}

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Ionicons
              name="calendar-outline"
              size={24}
              color={colors.primary}
            />

            <Text style={styles.summaryNumber}>
              {events.length}
            </Text>

            <Text style={styles.summaryLabel}>
              Total Events
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Ionicons
              name="checkmark-circle-outline"
              size={24}
              color="#16A34A"
            />

            <Text style={styles.summaryNumber}>
              {publishedCount}
            </Text>

            <Text style={styles.summaryLabel}>
              Published
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Ionicons
              name="document-text-outline"
              size={24}
              color="#D97706"
            />

            <Text style={styles.summaryNumber}>
              {draftCount}
            </Text>

            <Text style={styles.summaryLabel}>
              Drafts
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
            placeholder="Search events..."
            placeholderTextColor={colors.secondaryText}
            style={styles.searchInput}
          />
        </View>

        {/* EVENT LIST */}

        <Text style={styles.sectionTitle}>
          University Events
        </Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginTop: 35 }}
          />
        ) : filteredEvents.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name="calendar-clear-outline"
              size={48}
              color={colors.secondaryText}
            />

            <Text style={styles.emptyTitle}>
              No Events Found
            </Text>

            <Text style={styles.emptyDescription}>
              Add a new event or try another search.
            </Text>
          </View>
        ) : (
          filteredEvents.map(renderEvent)
        )}
      </ScrollView>

      {/* CREATE / EDIT MODAL */}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => {
          if (!saving) {
            setModalVisible(false);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingEvent
                  ? "Edit Event"
                  : "Create Event"}
              </Text>

              <Pressable
                onPress={() => setModalVisible(false)}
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
                "Event Title",
                "title",
                "Enter event title",
                { required: true }
              )}

              {renderInput(
                "Description",
                "description",
                "Describe the event...",
                { multiline: true }
              )}

              {renderInput(
                "Location",
                "location",
                "Enter event location"
              )}

              {renderDateInput(
                "Start Date and Time",
                "startDate",
                true
              )}

              {renderDateInput(
                "End Date and Time",
                "endDate",
                true
              )}

              {renderDateInput(
                "Registration Deadline",
                "registrationDeadline"
              )}

              {renderInput(
                "Event Capacity",
                "capacity",
                "Example: 100 (Optional)",
                { keyboardType: "numeric" }
              )}

              {renderInput(
                "Image URL",
                "imageUrl",
                "https://example.com/image.jpg"
              )}

              {/* EVENT STATUS */}

              <Text style={styles.inputLabel}>
                Event Status
              </Text>

              <View style={styles.statusOptions}>
                {(
                  [
                    "draft",
                    "published",
                    "cancelled",
                    "completed",
                  ] as EventStatus[]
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
                Dates use YYYY-MM-DDTHH:mm format (for example:
                2026-12-17T09:00). Times use your device's local
                timezone.
              </Text>

              {/* SAVE BUTTON */}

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
                      {editingEvent
                        ? "Update Event"
                        : "Create Event"}
                    </Text>
                  </>
                )}
              </Pressable>

              <View style={{ height: 20 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default EventManagementScreen;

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
      paddingBottom: 30,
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
      marginBottom: 20,
    },

    searchInput: {
      flex: 1,
      paddingVertical: 13,
      paddingHorizontal: 9,
      color: colors.text,
      fontSize: 13,
    },

    sectionTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: "800",
      marginBottom: 13,
    },

    eventCard: {
      backgroundColor: colors.card,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 15,
      marginBottom: 13,
    },

    eventTop: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },

    eventIcon: {
      width: 43,
      height: 43,
      borderRadius: 12,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
    },

    eventInfo: {
      flex: 1,
    },

    eventTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "800",
    },

    eventLocation: {
      color: colors.secondaryText,
      fontSize: 11,
      marginTop: 4,
    },

    statusBadge: {
      color: "#FFFFFF",
      fontSize: 9,
      fontWeight: "800",
      textTransform: "capitalize",
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: 20,
      overflow: "hidden",
    },

    eventDateRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      marginTop: 15,
    },

    eventDate: {
      color: colors.secondaryText,
      fontSize: 11,
      flex: 1,
    },

    eventActions: {
      flexDirection: "row",
      gap: 9,
      marginTop: 15,
    },

    editButton: {
      flex: 1,
      backgroundColor: "#2563EB",
      borderRadius: 9,
      padding: 10,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 6,
    },

    deleteButton: {
      flex: 1,
      backgroundColor: "#DC2626",
      borderRadius: 9,
      padding: 10,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 6,
    },

    actionButtonText: {
      color: "#FFFFFF",
      fontSize: 12,
      fontWeight: "700",
    },

    emptyState: {
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.card,
      borderRadius: 15,
      padding: 35,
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
      paddingHorizontal: 12,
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
  });