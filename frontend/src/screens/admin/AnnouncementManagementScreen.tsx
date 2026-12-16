
import React, { useCallback, useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  RefreshControl,
  Platform,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { useTheme } from "../../context/ThemeContext";
import { adminAnnouncementApi } from "../../api/adminApi";

// ======================================
// TYPES
// ======================================

type Audience = "all" | "student" | "staff" | "guest";

type AnnouncementStatus = "draft" | "published";

interface Announcement {
  id?: number;
  announcement_id?: number;
  title: string;
  content: string;
  audience: Audience;
  status: AnnouncementStatus;
  published_at?: string | null;
  expires_at?: string | null;
}

interface AnnouncementForm {
  title: string;
  content: string;
  audience: Audience;
  status: AnnouncementStatus;
}

// ======================================
// EMPTY FORM
// ======================================

const emptyForm: AnnouncementForm = {
  title: "",
  content: "",
  audience: "all",
  status: "draft",
};

// ======================================
// MAIN COMPONENT
// ======================================

const AnnouncementManagementScreen: React.FC = () => {
  const { colors } = useTheme();

  const styles = createStyles(colors);

  // ======================================
  // STATES
  // ======================================

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [saving, setSaving] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [modalVisible, setModalVisible] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);

  const [form, setForm] = useState<AnnouncementForm>(emptyForm);

  // ======================================
  // GET ANNOUNCEMENT ID
  // ======================================

  const getAnnouncementId = (item: Announcement) =>
    item.announcement_id ?? item.id;

  // ======================================
  // LOAD ANNOUNCEMENTS
  // ======================================

  const loadAnnouncements = useCallback(async () => {
    try {
      const response = await adminAnnouncementApi.getAll({
        page: 1,
        limit: 100,
      });

      const body = response.data;

      // Backend returns data as an array
      const records =
        body?.data?.announcements ??
        body?.announcements ??
        body?.data?.items ??
        body?.items ??
        body?.data ??
        body;

      setAnnouncements(
        Array.isArray(records) ? records : []
      );

    } catch (error: any) {
      console.error(
        "Load announcements error:",
        error
      );

      const message =
        error?.response?.data?.message ??
        "Unable to load announcements. Please check your connection.";

      if (Platform.OS === "web") {
        window.alert(message);
      } else {
        Alert.alert("Error", message);
      }

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // ======================================
  // INITIAL LOAD
  // ======================================

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  // ======================================
  // REFRESH
  // ======================================

  const handleRefresh = () => {
    setRefreshing(true);
    loadAnnouncements();
  };

  // ======================================
  // OPEN CREATE FORM
  // ======================================

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalVisible(true);
  };

  // ======================================
  // OPEN EDIT FORM
  // ======================================

  const openEditForm = (item: Announcement) => {
    const id = getAnnouncementId(item);

    if (id === undefined) {
      if (Platform.OS === "web") {
        window.alert("Announcement ID is missing.");
      } else {
        Alert.alert("Error", "Announcement ID is missing.");
      }

      return;
    }

    setEditingId(id);

    setForm({
      title: item.title ?? "",
      content: item.content ?? "",
      audience: item.audience ?? "all",
      status: item.status ?? "draft",
    });

    setModalVisible(true);
  };

  // ======================================
  // SAVE ANNOUNCEMENT
  // CREATE OR UPDATE
  // ======================================

  const handleSave = async () => {
    if (!form.title.trim() || !form.content.trim()) {
      if (Platform.OS === "web") {
        window.alert("Title and content are required.");
      } else {
        Alert.alert(
          "Validation",
          "Title and content are required."
        );
      }

      return;
    }

    setSaving(true);

    const payload = {
      title: form.title.trim(),
      content: form.content.trim(),
      audience: form.audience,
      status: form.status,
    };

    try {
      if (editingId !== null) {
        await adminAnnouncementApi.update(
          editingId,
          payload
        );

        if (Platform.OS === "web") {
          window.alert("Announcement updated successfully.");
        } else {
          Alert.alert(
            "Success",
            "Announcement updated successfully."
          );
        }

      } else {
        await adminAnnouncementApi.create(payload);

        if (Platform.OS === "web") {
          window.alert("Announcement created successfully.");
        } else {
          Alert.alert(
            "Success",
            "Announcement created successfully."
          );
        }
      }

      setModalVisible(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadAnnouncements();

    } catch (error: any) {
      console.error(
        "Save announcement error:",
        error
      );

      const message =
        error?.response?.data?.message ??
        "Unable to save announcement. Please try again.";

      if (Platform.OS === "web") {
        window.alert(message);
      } else {
        Alert.alert("Save failed", message);
      }

    } finally {
      setSaving(false);
    }
  };

  // ======================================
  // DELETE ANNOUNCEMENT
  // WEB + ANDROID + IOS
  // ======================================

  const handleDelete = (item: Announcement) => {
    const id = getAnnouncementId(item);

    if (id === undefined) {
      if (Platform.OS === "web") {
        window.alert("Announcement ID is missing.");
      } else {
        Alert.alert(
          "Error",
          "Announcement ID is missing."
        );
      }

      return;
    }

    if (deletingId !== null) {
      return;
    }

    // Actual delete operation
    const deleteAnnouncement = async () => {
      try {
        setDeletingId(id);

        // Send DELETE request to backend
        await adminAnnouncementApi.delete(id);

        // Remove deleted announcement from frontend
        setAnnouncements((previous) =>
          previous.filter(
            (announcement) =>
              getAnnouncementId(announcement) !== id
          )
        );

        if (Platform.OS === "web") {
          window.alert(
            "Announcement deleted successfully."
          );
        } else {
          Alert.alert(
            "Success",
            "Announcement deleted successfully."
          );
        }

      } catch (error: any) {
        console.error(
          "Delete announcement error:",
          error
        );

        const message =
          error?.response?.data?.message ??
          "Unable to delete announcement. Please try again.";

        if (Platform.OS === "web") {
          window.alert(message);
        } else {
          Alert.alert("Delete failed", message);
        }

      } finally {
        setDeletingId(null);
      }
    };

    // WEB CONFIRMATION
    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        `Are you sure you want to delete "${item.title}"?`
      );

      if (confirmed) {
        void deleteAnnouncement();
      }

      return;
    }

    // ANDROID AND IOS CONFIRMATION
    Alert.alert(
      "Delete Announcement",
      `Are you sure you want to delete "${item.title}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            void deleteAnnouncement();
          },
        },
      ]
    );
  };

  // ======================================
  // AUDIENCE OPTIONS
  // ======================================

  const audienceOptions: {
    label: string;
    value: Audience;
  }[] = [
    { label: "Everyone", value: "all" },
    { label: "Students", value: "student" },
    { label: "Staff", value: "staff" },
    { label: "Guests", value: "guest" },
  ];

  // ======================================
  // STATUS OPTIONS
  // ======================================

  const statusOptions: {
    label: string;
    value: AnnouncementStatus;
  }[] = [
    { label: "Draft", value: "draft" },
    { label: "Published", value: "published" },
  ];

  // ======================================
  // REUSABLE OPTION BUTTON
  // ======================================

  const renderOption = <T extends string,>(
    label: string,
    value: T,
    selected: T,
    onSelect: (value: T) => void
  ) => (
    <Pressable
      key={value}
      onPress={() => onSelect(value)}
      style={[
        styles.optionButton,
        selected === value && styles.selectedOption,
      ]}
    >
      <Text
        style={[
          styles.optionText,
          selected === value && styles.selectedOptionText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );

  // ======================================
  // RENDER ANNOUNCEMENT CARD
  // ======================================

  const renderAnnouncement = (item: Announcement) => {
    const id = getAnnouncementId(item);

    const isDeleting = deletingId === id;

    return (
      <View
        key={id ?? item.title}
        style={styles.announcementCard}
      >
        <View style={styles.cardTop}>
          <View style={styles.cardTitleContainer}>
            <Text style={styles.cardTitle}>
              {item.title}
            </Text>

            <Text
              style={styles.cardContent}
              numberOfLines={3}
            >
              {item.content}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              item.status === "published"
                ? styles.publishedBadge
                : styles.draftBadge,
            ]}
          >
            <Text style={styles.statusText}>
              {item.status?.toUpperCase() ?? "UNKNOWN"}
            </Text>
          </View>
        </View>

        <View style={styles.metadata}>
          <Ionicons
            name="people-outline"
            size={15}
            color={colors.secondaryText}
          />

          <Text style={styles.metadataText}>
            Audience: {item.audience ?? "all"}
          </Text>
        </View>

        <View style={styles.cardActions}>
          <Pressable
            style={styles.editButton}
            onPress={() => openEditForm(item)}
            disabled={isDeleting}
          >
            <Ionicons
              name="create-outline"
              size={17}
              color="#FFFFFF"
            />

            <Text style={styles.actionText}>
              Edit
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.deleteButton,
              isDeleting && styles.disabledButton,
            ]}
            onPress={() => handleDelete(item)}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Ionicons
                  name="trash-outline"
                  size={17}
                  color="#FFFFFF"
                />

                <Text style={styles.actionText}>
                  Delete
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    );
  };

  // ======================================
  // MAIN UI
  // ======================================

  return (
    <View style={styles.container}>

      {/* HEADER */}

      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>
            Announcements
          </Text>

          <Text style={styles.subheading}>
            Create and manage university announcements
          </Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={openCreateForm}
        >
          <Ionicons
            name="add"
            size={22}
            color="#FFFFFF"
          />

          <Text style={styles.addButtonText}>
            Create
          </Text>
        </Pressable>
      </View>

      {/* SUMMARY CARD */}

      <View style={styles.summaryCard}>
        <Ionicons
          name="megaphone-outline"
          size={27}
          color={colors.primary}
        />

        <View style={styles.summaryText}>
          <Text style={styles.summaryNumber}>
            {announcements.length}
          </Text>

          <Text style={styles.summaryLabel}>
            Loaded announcements
          </Text>
        </View>
      </View>

      {/* ANNOUNCEMENT LIST */}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />

          <Text style={styles.loadingText}>
            Loading announcements...
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {announcements.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="megaphone-outline"
                size={48}
                color={colors.secondaryText}
              />

              <Text style={styles.emptyTitle}>
                No announcements yet
              </Text>

              <Text style={styles.emptyDescription}>
                Create your first university announcement.
              </Text>
            </View>
          ) : (
            announcements.map(renderAnnouncement)
          )}
        </ScrollView>
      )}

      {/* CREATE / EDIT MODAL */}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>

            {/* MODAL HEADER */}

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId !== null
                  ? "Edit Announcement"
                  : "Create Announcement"}
              </Text>

              <Pressable
                onPress={() => setModalVisible(false)}
              >
                <Ionicons
                  name="close-circle-outline"
                  size={28}
                  color={colors.secondaryText}
                />
              </Pressable>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >

              {/* TITLE */}

              <Text style={styles.inputLabel}>
                Title *
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Enter announcement title"
                placeholderTextColor={colors.secondaryText}
                value={form.title}
                onChangeText={(title) =>
                  setForm((previous) => ({
                    ...previous,
                    title,
                  }))
                }
              />

              {/* CONTENT */}

              <Text style={styles.inputLabel}>
                Content *
              </Text>

              <TextInput
                style={[
                  styles.input,
                  styles.textArea,
                ]}
                placeholder="Write announcement content..."
                placeholderTextColor={colors.secondaryText}
                value={form.content}
                onChangeText={(content) =>
                  setForm((previous) => ({
                    ...previous,
                    content,
                  }))
                }
                multiline
                textAlignVertical="top"
              />

              {/* AUDIENCE */}

              <Text style={styles.inputLabel}>
                Audience
              </Text>

              <View style={styles.optionsContainer}>
                {audienceOptions.map((option) =>
                  renderOption(
                    option.label,
                    option.value,
                    form.audience,
                    (audience) =>
                      setForm((previous) => ({
                        ...previous,
                        audience,
                      }))
                  )
                )}
              </View>

              {/* PUBLICATION STATUS */}

              <Text style={styles.inputLabel}>
                Publication Status
              </Text>

              <View style={styles.optionsContainer}>
                {statusOptions.map((option) =>
                  renderOption(
                    option.label,
                    option.value,
                    form.status,
                    (status) =>
                      setForm((previous) => ({
                        ...previous,
                        status,
                      }))
                  )
                )}
              </View>

              {/* SAVE BUTTON */}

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
                      {editingId !== null
                        ? "Update Announcement"
                        : "Create Announcement"}
                    </Text>
                  </>
                )}
              </Pressable>

            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default AnnouncementManagementScreen;

// ======================================
// STYLES
// ======================================

const createStyles = (colors: any) =>
  StyleSheet.create({

    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    header: {
      padding: 16,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },

    heading: {
      color: colors.text,
      fontSize: 21,
      fontWeight: "800",
    },

    subheading: {
      color: colors.secondaryText,
      fontSize: 11,
      marginTop: 5,
    },

    addButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#123B70",
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 10,
      gap: 4,
    },

    addButtonText: {
      color: "#FFFFFF",
      fontSize: 12,
      fontWeight: "700",
    },

    summaryCard: {
      marginHorizontal: 16,
      marginBottom: 15,
      backgroundColor: colors.card,
      borderRadius: 13,
      padding: 15,
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
      gap: 13,
    },

    summaryText: {
      flex: 1,
    },

    summaryNumber: {
      color: colors.text,
      fontSize: 20,
      fontWeight: "800",
    },

    summaryLabel: {
      color: colors.secondaryText,
      fontSize: 11,
      marginTop: 3,
    },

    listContent: {
      paddingHorizontal: 16,
      paddingBottom: 30,
    },

    announcementCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      padding: 14,
      marginBottom: 12,
    },

    cardTop: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
    },

    cardTitleContainer: {
      flex: 1,
    },

    cardTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "800",
    },

    cardContent: {
      color: colors.secondaryText,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 7,
    },

    statusBadge: {
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 5,
    },

    publishedBadge: {
      backgroundColor: "#DCFCE7",
    },

    draftBadge: {
      backgroundColor: "#FEF3C7",
    },

    statusText: {
      color: "#334155",
      fontSize: 9,
      fontWeight: "800",
    },

    metadata: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 12,
      gap: 6,
    },

    metadataText: {
      color: colors.secondaryText,
      fontSize: 11,
    },

    cardActions: {
      flexDirection: "row",
      gap: 10,
      marginTop: 14,
    },

    editButton: {
      flex: 1,
      backgroundColor: "#2563EB",
      borderRadius: 9,
      padding: 10,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 6,
    },

    deleteButton: {
      flex: 1,
      backgroundColor: "#DC2626",
      borderRadius: 9,
      padding: 10,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 6,
    },

    actionText: {
      color: "#FFFFFF",
      fontSize: 12,
      fontWeight: "700",
    },

    center: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },

    loadingText: {
      color: colors.secondaryText,
      marginTop: 10,
      fontSize: 12,
    },

    emptyState: {
      alignItems: "center",
      justifyContent: "center",
      padding: 35,
      marginTop: 25,
    },

    emptyTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "800",
      marginTop: 14,
    },

    emptyDescription: {
      color: colors.secondaryText,
      fontSize: 12,
      marginTop: 7,
      textAlign: "center",
    },

    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "flex-end",
    },

    modalContent: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,
      padding: 20,
      maxHeight: "90%",
    },

    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 20,
    },

    modalTitle: {
      color: colors.text,
      fontSize: 18,
      fontWeight: "800",
    },

    inputLabel: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "700",
      marginBottom: 8,
      marginTop: 13,
    },

    input: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      padding: 12,
      color: colors.text,
      fontSize: 13,
    },

    textArea: {
      minHeight: 110,
    },

    optionsContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },

    optionButton: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 9,
      backgroundColor: colors.card,
    },

    selectedOption: {
      backgroundColor: "#123B70",
      borderColor: "#123B70",
    },

    optionText: {
      color: colors.text,
      fontSize: 11,
      fontWeight: "600",
    },

    selectedOptionText: {
      color: "#FFFFFF",
    },

    saveButton: {
      backgroundColor: "#123B70",
      borderRadius: 11,
      padding: 15,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      marginTop: 25,
      marginBottom: 15,
    },
 saveButtonText: {
  color: "#FFFFFF",
  fontSize: 13,
  fontWeight: "800",
},
    disabledButton: {
      opacity: 0.6,
    },
  });
