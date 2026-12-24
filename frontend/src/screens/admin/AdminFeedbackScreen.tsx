
import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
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

// Change this import path only if your existing Admin API file
// has a different filename.
import { adminFeedbackApi } from "../../api/adminApi";

// ========================================
// TYPES
// ========================================

type FeedbackStatus =
  | "under_review"
  | "responded"
  | "closed";

type FeedbackItem = {
  feedback_id: number;
  user_id?: number;
  subject: string;
  message: string;
  feedback_type: string;
  status: FeedbackStatus | "submitted";

  admin_response?: string | null;
  responded_at?: string | null;
  created_at: string;

  full_name?: string;
  student_name?: string;
  name?: string;
  email?: string;

  [key: string]: any;
};

type StatusFilter =
  | "all"
  | "submitted"
  | "under_review"
  | "responded"
  | "closed";

// ========================================
// HELPER FUNCTIONS
// ========================================

const getStatusLabel = (status: string) => {
  switch (status) {
    case "submitted":
      return "Submitted";
    case "under_review":
      return "Under Review";
    case "responded":
      return "Responded";
    case "closed":
      return "Closed";
    default:
      return status;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "submitted":
      return "#2563EB";
    case "under_review":
      return "#D97706";
    case "responded":
      return "#16A34A";
    case "closed":
      return "#64748B";
    default:
      return "#64748B";
  }
};

const getStudentName = (item: FeedbackItem) => {
  return (
    item.full_name ||
    item.student_name ||
    item.name ||
    `Student #${item.user_id ?? "Unknown"}`
  );
};

const formatDate = (date?: string | null) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString();
};

// ========================================
// MAIN COMPONENT
// ========================================

const AdminFeedbackScreen: React.FC = () => {
  const { colors } = useTheme();

  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [selectedFeedback, setSelectedFeedback] =
    useState<FeedbackItem | null>(null);

  const [filter, setFilter] = useState<StatusFilter>("all");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [adminResponse, setAdminResponse] = useState("");

  const [modalVisible, setModalVisible] = useState(false);

  const styles = createStyles(colors);

  // ========================================
  // LOAD ALL FEEDBACK
  // ========================================

  const loadFeedback = useCallback(async () => {
    try {
      const response = await adminFeedbackApi.getAll();

      const rows = response?.data?.data;

      if (Array.isArray(rows)) {
        setFeedbackList(rows);
      } else {
        setFeedbackList([]);
      }
    } catch (error: any) {
      console.error(
        "Load feedback error:",
        error?.response?.data || error
      );

      Alert.alert(
        "Error",
        error?.response?.data?.message ||
          "Unable to load student feedback."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadFeedback();
  };

  // ========================================
  // FILTER FEEDBACK
  // ========================================

  const filteredFeedback = useMemo(() => {
    if (filter === "all") {
      return feedbackList;
    }

    return feedbackList.filter(
      (item) => item.status === filter
    );
  }, [feedbackList, filter]);

  // ========================================
  // OPEN FEEDBACK DETAILS
  // ========================================

  const openFeedbackDetails = async (item: FeedbackItem) => {
    setSelectedFeedback(item);
    setAdminResponse(item.admin_response || "");
    setModalVisible(true);

    try {
      const response = await adminFeedbackApi.getById(
        item.feedback_id
      );

      const details = response?.data?.data;

      if (details) {
        setSelectedFeedback(details);
        setAdminResponse(details.admin_response || "");
      }
    } catch (error: any) {
      console.error(
        "Feedback details error:",
        error?.response?.data || error
      );

      // Keep the feedback already loaded in the list.
    }
  };

  // ========================================
  // UPDATE FEEDBACK STATUS
  // ========================================

  const updateFeedbackStatus = async (
    status: FeedbackStatus
  ) => {
    if (!selectedFeedback) return;

    if (
      status === "responded" &&
      !adminResponse.trim()
    ) {
      Alert.alert(
        "Response Required",
        "Please write an admin response before marking feedback as responded."
      );
      return;
    }

    try {
      setUpdating(true);

      await adminFeedbackApi.updateStatus(
        selectedFeedback.feedback_id,
        {
          status,
          ...(status === "responded"
            ? { admin_response: adminResponse.trim() }
            : {}),
        }
      );

      Alert.alert(
        "Success",
        status === "responded"
          ? "Your response has been submitted successfully. The student will be notified by the backend."
          : `Feedback status updated to ${getStatusLabel(status)}.`
      );

      setModalVisible(false);
      setSelectedFeedback(null);
      setAdminResponse("");

      await loadFeedback();
    } catch (error: any) {
      console.error(
        "Update feedback error:",
        error?.response?.data || error
      );

      Alert.alert(
        "Update Failed",
        error?.response?.data?.message ||
          "Unable to update feedback. Please try again."
      );
    } finally {
      setUpdating(false);
    }
  };

  // ========================================
  // STATUS FILTER BUTTON
  // ========================================

  const renderFilterButton = (
    label: string,
    value: StatusFilter
  ) => {
    const active = filter === value;

    return (
      <Pressable
        key={value}
        onPress={() => setFilter(value)}
        style={[
          styles.filterButton,
          active && styles.activeFilterButton,
        ]}
      >
        <Text
          style={[
            styles.filterText,
            active && styles.activeFilterText,
          ]}
        >
          {label}
        </Text>
      </Pressable>
    );
  };

  // ========================================
  // FEEDBACK CARD
  // ========================================

  const renderFeedbackItem = ({
    item,
  }: {
    item: FeedbackItem;
  }) => {
    const statusColor = getStatusColor(item.status);

    return (
      <Pressable
        style={({ pressed }) => [
          styles.feedbackCard,
          pressed && styles.pressedCard,
        ]}
        onPress={() => openFeedbackDetails(item)}
      >
        <View style={styles.cardTop}>
          <View style={styles.feedbackIcon}>
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={23}
              color={colors.primary}
            />
          </View>

          <View style={styles.cardHeading}>
            <Text style={styles.subject} numberOfLines={2}>
              {item.subject}
            </Text>

            <Text style={styles.studentName}>
              {getStudentName(item)}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: `${statusColor}18` },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: statusColor },
              ]}
            >
              {getStatusLabel(item.status)}
            </Text>
          </View>
        </View>

        <Text style={styles.messagePreview} numberOfLines={3}>
          {item.message}
        </Text>

        <View style={styles.cardBottom}>
          <View style={styles.metadata}>
            <Ionicons
              name="pricetag-outline"
              size={14}
              color={colors.secondaryText}
            />

            <Text style={styles.metadataText}>
              {item.feedback_type || "General"}
            </Text>
          </View>

          <View style={styles.metadata}>
            <Ionicons
              name="calendar-outline"
              size={14}
              color={colors.secondaryText}
            />

            <Text style={styles.metadataText}>
              {formatDate(item.created_at)}
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.primary}
          />
        </View>
      </Pressable>
    );
  };

  // ========================================
  // LOADING SCREEN
  // ========================================

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />

        <Text style={styles.loadingText}>
          Loading student feedback...
        </Text>
      </View>
    );
  }

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredFeedback}
        keyExtractor={(item) =>
          String(item.feedback_id)
        }
        renderItem={renderFeedbackItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <View>
            {/* HEADER */}

            <View style={styles.headerCard}>
              <View style={styles.headerText}>
                <Text style={styles.headerTitle}>
                  Feedback Management
                </Text>

                <Text style={styles.headerDescription}>
                  Review student feedback and manage responses.
                </Text>
              </View>

              <View style={styles.headerIcon}>
                <Ionicons
                  name="chatbubbles"
                  size={30}
                  color="#FFFFFF"
                />
              </View>
            </View>

            {/* STATISTICS */}

            <View style={styles.statistics}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>
                  {feedbackList.length}
                </Text>

                <Text style={styles.statLabel}>
                  Total
                </Text>
              </View>

              <View style={styles.statCard}>
                <Text style={[styles.statNumber, { color: "#D97706" }]}>
                  {
                    feedbackList.filter(
                      (item) =>
                        item.status === "submitted" ||
                        item.status === "under_review"
                    ).length
                  }
                </Text>

                <Text style={styles.statLabel}>
                  Pending
                </Text>
              </View>

              <View style={styles.statCard}>
                <Text style={[styles.statNumber, { color: "#16A34A" }]}>
                  {
                    feedbackList.filter(
                      (item) => item.status === "responded"
                    ).length
                  }
                </Text>

                <Text style={styles.statLabel}>
                  Responded
                </Text>
              </View>
            </View>

            {/* FILTERS */}

            <Text style={styles.sectionTitle}>
              Filter Feedback
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterContainer}
            >
              {renderFilterButton("All", "all")}
              {renderFilterButton("Submitted", "submitted")}
              {renderFilterButton("Under Review", "under_review")}
              {renderFilterButton("Responded", "responded")}
              {renderFilterButton("Closed", "closed")}
            </ScrollView>

            <View style={styles.listHeading}>
              <Text style={styles.sectionTitle}>
                Student Feedback
              </Text>

              <Text style={styles.countText}>
                {filteredFeedback.length} records
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="file-tray-outline"
              size={48}
              color={colors.secondaryText}
            />

            <Text style={styles.emptyTitle}>
              No Feedback Found
            </Text>

            <Text style={styles.emptyDescription}>
              There are no feedback records for this filter.
            </Text>
          </View>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            <Ionicons
              name="school-outline"
              size={18}
              color={colors.secondaryText}
            />

            <Text style={styles.footerText}>
              Injibara University Campus Life & Services
            </Text>
          </View>
        }
      />

      {/* ========================================
          FEEDBACK DETAILS MODAL
      ======================================== */}

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Feedback Details
              </Text>

              <Pressable
                onPress={() => setModalVisible(false)}
                style={styles.closeButton}
              >
                <Ionicons
                  name="close"
                  size={25}
                  color={colors.text}
                />
              </Pressable>
            </View>

            {selectedFeedback && (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.modalContent}
              >
                {/* STUDENT INFORMATION */}

                <Text style={styles.detailLabel}>
                  STUDENT INFORMATION
                </Text>

                <View style={styles.detailCard}>
                  <View style={styles.detailRow}>
                    <Ionicons
                      name="person-circle-outline"
                      size={23}
                      color={colors.primary}
                    />

                    <View style={styles.detailTextContainer}>
                      <Text style={styles.detailMainText}>
                        {getStudentName(selectedFeedback)}
                      </Text>

                      <Text style={styles.detailSubText}>
                        {selectedFeedback.email || "Email unavailable"}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* FEEDBACK INFORMATION */}

                <Text style={styles.detailLabel}>
                  FEEDBACK INFORMATION
                </Text>

                <View style={styles.detailCard}>
                  <Text style={styles.detailMainText}>
                    {selectedFeedback.subject}
                  </Text>

                  <Text style={styles.detailSubText}>
                    Type: {selectedFeedback.feedback_type}
                  </Text>

                  <Text style={styles.detailSubText}>
                    Submitted: {formatDate(selectedFeedback.created_at)}
                  </Text>

                  <View
                    style={[
                      styles.statusBadge,
                      {
                        alignSelf: "flex-start",
                        marginTop: 12,
                        backgroundColor: `${getStatusColor(
                          selectedFeedback.status
                        )}18`,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color: getStatusColor(
                            selectedFeedback.status
                          ),
                        },
                      ]}
                    >
                      {getStatusLabel(selectedFeedback.status)}
                    </Text>
                  </View>

                  <View style={styles.messageBox}>
                    <Text style={styles.messageLabel}>
                      Student Message
                    </Text>

                    <Text style={styles.fullMessage}>
                      {selectedFeedback.message}
                    </Text>
                  </View>
                </View>

                {/* EXISTING ADMIN RESPONSE */}

                {selectedFeedback.admin_response ? (
                  <>
                    <Text style={styles.detailLabel}>
                      EXISTING ADMIN RESPONSE
                    </Text>

                    <View style={styles.responseCard}>
                      <Text style={styles.fullMessage}>
                        {selectedFeedback.admin_response}
                      </Text>

                      {selectedFeedback.responded_at && (
                        <Text style={styles.detailSubText}>
                          Responded: {formatDate(
                            selectedFeedback.responded_at
                          )}
                        </Text>
                      )}
                    </View>
                  </>
                ) : null}

                {/* ADMIN RESPONSE INPUT */}

                {selectedFeedback.status !== "closed" && (
                  <>
                    <Text style={styles.detailLabel}>
                      ADMIN RESPONSE
                    </Text>

                    <TextInput
                      style={styles.responseInput}
                      placeholder="Write your response to the student..."
                      placeholderTextColor={colors.secondaryText}
                      value={adminResponse}
                      onChangeText={setAdminResponse}
                      multiline
                      textAlignVertical="top"
                    />

                    <Text style={styles.inputHint}>
                      A response is required before selecting Respond.
                    </Text>
                  </>
                )}

                {/* ACTION BUTTONS */}

                <Text style={styles.detailLabel}>
                  UPDATE FEEDBACK STATUS
                </Text>

                <Pressable
                  disabled={updating}
                  style={[
                    styles.actionButton,
                    { backgroundColor: "#D97706" },
                    updating && styles.disabledButton,
                  ]}
                  onPress={() =>
                    updateFeedbackStatus("under_review")
                  }
                >
                  {updating ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons
                        name="time-outline"
                        size={18}
                        color="#FFFFFF"
                      />

                      <Text style={styles.actionButtonText}>
                        Mark as Under Review
                      </Text>
                    </>
                  )}
                </Pressable>

                <Pressable
                  disabled={updating}
                  style={[
                    styles.actionButton,
                    { backgroundColor: "#16A34A" },
                    updating && styles.disabledButton,
                  ]}
                  onPress={() =>
                    updateFeedbackStatus("responded")
                  }
                >
                  {updating ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons
                        name="send-outline"
                        size={18}
                        color="#FFFFFF"
                      />

                      <Text style={styles.actionButtonText}>
                        Send Response
                      </Text>
                    </>
                  )}
                </Pressable>

                <Pressable
                  disabled={updating}
                  style={[
                    styles.actionButton,
                    { backgroundColor: "#64748B" },
                    updating && styles.disabledButton,
                  ]}
                  onPress={() =>
                    Alert.alert(
                      "Close Feedback",
                      "Are you sure you want to close this feedback?",
                      [
                        {
                          text: "Cancel",
                          style: "cancel",
                        },
                        {
                          text: "Close Feedback",
                          onPress: () =>
                            updateFeedbackStatus("closed"),
                        },
                      ]
                    )
                  }
                >
                  {updating ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons
                        name="checkmark-done-outline"
                        size={18}
                        color="#FFFFFF"
                      />

                      <Text style={styles.actionButtonText}>
                        Close Feedback
                      </Text>
                    </>
                  )}
                </Pressable>

                <View style={{ height: 20 }} />
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default AdminFeedbackScreen;

// ========================================
// STYLES
// ========================================

const createStyles = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    listContent: {
      padding: 16,
      paddingBottom: 30,
      flexGrow: 1,
    },

    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.background,
    },

    loadingText: {
      color: colors.secondaryText,
      marginTop: 12,
      fontSize: 13,
    },

    headerCard: {
      backgroundColor: "#123B70",
      borderRadius: 18,
      padding: 20,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 17,
    },

    headerText: {
      flex: 1,
      paddingRight: 10,
    },

    headerTitle: {
      color: "#FFFFFF",
      fontSize: 19,
      fontWeight: "800",
    },

    headerDescription: {
      color: "#DBEAFE",
      fontSize: 12,
      lineHeight: 19,
      marginTop: 7,
    },

    headerIcon: {
      width: 55,
      height: 55,
      borderRadius: 16,
      backgroundColor: "#FFFFFF25",
      alignItems: "center",
      justifyContent: "center",
    },

    statistics: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 22,
      gap: 9,
    },

    statCard: {
      flex: 1,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 13,
      paddingVertical: 15,
      alignItems: "center",
    },

    statNumber: {
      color: colors.primary,
      fontSize: 23,
      fontWeight: "800",
    },

    statLabel: {
      color: colors.secondaryText,
      fontSize: 11,
      fontWeight: "600",
      marginTop: 4,
    },

    sectionTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "800",
    },

    filterContainer: {
      flexDirection: "row",
      gap: 8,
      paddingVertical: 13,
    },

    filterButton: {
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 20,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },

    activeFilterButton: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },

    filterText: {
      color: colors.secondaryText,
      fontSize: 11,
      fontWeight: "700",
    },

    activeFilterText: {
      color: "#FFFFFF",
    },

    listHeading: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 9,
      marginBottom: 13,
    },

    countText: {
      color: colors.secondaryText,
      fontSize: 11,
    },

    feedbackCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 15,
      padding: 14,
      marginBottom: 12,
    },

    pressedCard: {
      opacity: 0.75,
    },

    cardTop: {
      flexDirection: "row",
      alignItems: "center",
    },

    feedbackIcon: {
      width: 43,
      height: 43,
      borderRadius: 12,
      backgroundColor: `${colors.primary}15`,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 10,
    },

    cardHeading: {
      flex: 1,
      paddingRight: 6,
    },

    subject: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "800",
    },

    studentName: {
      color: colors.secondaryText,
      fontSize: 11,
      marginTop: 4,
    },

    statusBadge: {
      paddingHorizontal: 9,
      paddingVertical: 6,
      borderRadius: 20,
    },

    statusText: {
      fontSize: 9,
      fontWeight: "800",
    },

    messagePreview: {
      color: colors.secondaryText,
      fontSize: 12,
      lineHeight: 19,
      marginTop: 13,
    },

    cardBottom: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      borderTopWidth: 1,
      borderTopColor: colors.border,
      marginTop: 13,
      paddingTop: 11,
    },

    metadata: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },

    metadataText: {
      color: colors.secondaryText,
      fontSize: 10,
    },

    emptyContainer: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 45,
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

    footer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      marginTop: 18,
    },

    footerText: {
      color: colors.secondaryText,
      fontSize: 10,
    },

    // MODAL

    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.55)",
      justifyContent: "flex-end",
    },

    modalContainer: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,
      maxHeight: "92%",
      minHeight: "65%",
    },

    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 18,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    modalTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: "800",
    },

    closeButton: {
      padding: 4,
    },

    modalContent: {
      padding: 17,
      paddingBottom: 30,
    },

    detailLabel: {
      color: colors.secondaryText,
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 0.8,
      marginTop: 15,
      marginBottom: 9,
    },

    detailCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 13,
      padding: 14,
    },

    detailRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },

    detailTextContainer: {
      flex: 1,
    },

    detailMainText: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "800",
    },

    detailSubText: {
      color: colors.secondaryText,
      fontSize: 11,
      marginTop: 5,
    },

    messageBox: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      marginTop: 15,
      paddingTop: 13,
    },

    messageLabel: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
      marginBottom: 8,
    },

    fullMessage: {
      color: colors.text,
      fontSize: 13,
      lineHeight: 21,
    },

    responseCard: {
      backgroundColor: `${colors.primary}12`,
      borderRadius: 12,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },

    responseInput: {
      minHeight: 115,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 13,
      color: colors.text,
      fontSize: 13,
      lineHeight: 20,
    },

    inputHint: {
      color: colors.secondaryText,
      fontSize: 10,
      marginTop: 6,
    },

    actionButton: {
      minHeight: 46,
      borderRadius: 11,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      marginTop: 9,
      paddingHorizontal: 12,
    },

    actionButtonText: {
      color: "#FFFFFF",
      fontSize: 12,
      fontWeight: "800",
    },

    disabledButton: {
      opacity: 0.6,
    },
  });
