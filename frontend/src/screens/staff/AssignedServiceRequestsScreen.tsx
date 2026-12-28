
import React, {
  useCallback,
  useMemo,
  useState,
} from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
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
import {
  useFocusEffect,
  useNavigation,
} from "@react-navigation/native";

import apiClient from "../../api/apiClient";

import staffServiceRequestApi, {
  StaffAssignedServiceRequest,
  StaffRequestStatus,
} from "../../api/staffServiceRequestApi";

import { useTheme } from "../../context/ThemeContext";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type RequestHistory = {
  history_id?: number;
  request_id: number;
  changed_by?: number | null;
  old_status?: string | null;
  new_status: string;
  comment?: string | null;
  changed_at: string;
  changed_by_name?: string | null;
};

type RequestDetailsResponse = {
  request: StaffAssignedServiceRequest;
  history: RequestHistory[];
};

type ThemeColors = {
  background: string;
  text: string;
  secondaryText: string;
  primary: string;
  card: string;
  border: string;
};

type FilterValue =
  | "all"
  | "submitted"
  | "accepted"
  | "in_progress";

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const formatDate = (date?: string | null) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString();
};

const formatStatus = (status: string) => {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case "submitted":
      return "#2563EB";
    case "accepted":
      return "#0891B2";
    case "in_progress":
      return "#D97706";
    case "completed":
      return "#16A34A";
    case "rejected":
    case "cancelled":
      return "#DC2626";
    default:
      return "#64748B";
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority.toLowerCase()) {
    case "high":
      return "#DC2626";
    case "normal":
      return "#2563EB";
    case "low":
      return "#16A34A";
    default:
      return "#64748B";
  }
};

// --------------------------------------------------
// MAIN SCREEN
// --------------------------------------------------

const AssignedServiceRequestsScreen = () => {
  const navigation = useNavigation<any>();

  const { colors } = useTheme();

  const styles = useMemo(
    () => createStyles(colors),
    [colors]
  );

  // REQUEST DATA
  const [requests, setRequests] = useState<
    StaffAssignedServiceRequest[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // SEARCH AND FILTER
  const [search, setSearch] = useState("");
  const [selectedFilter, setSelectedFilter] =
    useState<FilterValue>("all");

  // DETAILS MODAL
  const [detailsVisible, setDetailsVisible] =
    useState(false);

  const [selectedRequest, setSelectedRequest] =
    useState<StaffAssignedServiceRequest | null>(null);

  const [requestHistory, setRequestHistory] =
    useState<RequestHistory[]>([]);

  const [detailsLoading, setDetailsLoading] =
    useState(false);

  const [detailsError, setDetailsError] = useState("");

  // STATUS UPDATE
  const [comment, setComment] = useState("");
  const [updatingStatus, setUpdatingStatus] =
    useState(false);

  // --------------------------------------------------
  // LOAD ASSIGNED REQUESTS
  // --------------------------------------------------

  const loadRequests = useCallback(
    async (showLoader = true) => {
      try {
        if (showLoader) {
          setLoading(true);
        }

        setError("");

        const data =
          await staffServiceRequestApi.getAssignedServiceRequests();

        setRequests(Array.isArray(data) ? data : []);
      } catch (err: any) {
        console.error(
          "Load assigned requests error:",
          err.response?.data || err.message
        );

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load assigned service requests."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  // Refresh requests whenever this screen becomes active.
  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [loadRequests])
  );

  // --------------------------------------------------
  // REFRESH
  // --------------------------------------------------

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    loadRequests(false);
  }, [loadRequests]);

  // --------------------------------------------------
  // LOAD REQUEST DETAILS
  // --------------------------------------------------

  const loadRequestDetails = async (requestId: number) => {
    try {
      setDetailsLoading(true);
      setDetailsError("");

      const response = await apiClient.get(
        `/service-requests/${requestId}`
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message ||
            "Unable to load request details."
        );
      }

      const details: RequestDetailsResponse =
        response.data.data;

      if (!details?.request) {
        throw new Error(
          "Request details were not returned."
        );
      }

      setSelectedRequest(details.request);

      setRequestHistory(
        Array.isArray(details.history)
          ? details.history
          : []
      );
    } catch (err: any) {
      console.error(
        "Staff request details error:",
        err.response?.data || err.message
      );

      setDetailsError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load request details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // --------------------------------------------------
  // OPEN REQUEST DETAILS
  // --------------------------------------------------

  const openRequestDetails = async (
    request: StaffAssignedServiceRequest
  ) => {
    setSelectedRequest(request);
    setRequestHistory([]);
    setComment("");
    setDetailsError("");
    setDetailsVisible(true);

    await loadRequestDetails(request.request_id);
  };

  // --------------------------------------------------
  // CLOSE DETAILS
  // --------------------------------------------------

  const closeDetails = () => {
    if (updatingStatus) return;

    setDetailsVisible(false);
    setSelectedRequest(null);
    setRequestHistory([]);
    setComment("");
    setDetailsError("");
  };

  // --------------------------------------------------
  // UPDATE REQUEST STATUS
  // --------------------------------------------------

  
const handleStatusUpdate = async (
  newStatus: StaffRequestStatus
) => {
  if (!selectedRequest || updatingStatus) return;

  const requestId = selectedRequest.request_id;

  try {
    setUpdatingStatus(true);
    setDetailsError("");

    console.log("STAFF STATUS UPDATE STARTED:", {
      requestId,
      newStatus,
    });

    // SEND PATCH REQUEST TO BACKEND
    const result =
      await staffServiceRequestApi.updateAssignedRequestStatus(
        requestId,
        newStatus,
        comment.trim() || undefined
      );

    console.log("STATUS UPDATE SUCCESS:", result);

    setComment("");

    // REFRESH ASSIGNED REQUESTS
    await loadRequests(false);

    // CLOSE DETAILS FOR COMPLETED OR REJECTED REQUESTS
    if (
      newStatus === "completed" ||
      newStatus === "rejected"
    ) {
      setDetailsVisible(false);
      setSelectedRequest(null);
      setRequestHistory([]);

      Alert.alert(
        "Success",
        `Request ${formatStatus(newStatus)} successfully.`
      );
    } else {
      // RELOAD DETAILS FOR ACCEPTED OR IN-PROGRESS REQUESTS
      await loadRequestDetails(requestId);

      Alert.alert(
        "Success",
        `Request status changed to ${formatStatus(newStatus)}.`
      );
    }
  } catch (err: any) {
    console.error(
      "STAFF STATUS UPDATE FAILED:",
      err.response?.data || err.message
    );

    const errorMessage =
      err.response?.data?.message ||
      err.message ||
      "Unable to update service request.";

    setDetailsError(errorMessage);

    Alert.alert("Update Failed", errorMessage);
  } finally {
    setUpdatingStatus(false);
  }
};


  // --------------------------------------------------
  // SEARCH AND FILTER
  // --------------------------------------------------

  const filteredRequests = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return requests.filter((request) => {
      const matchesSearch =
        !keyword ||
        String(request.request_id).includes(keyword) ||
        request.title?.toLowerCase().includes(keyword) ||
        request.description?.toLowerCase().includes(keyword) ||
        request.category_name?.toLowerCase().includes(keyword) ||
        request.requester_name?.toLowerCase().includes(keyword) ||
        request.location_description
          ?.toLowerCase()
          .includes(keyword);

      const matchesFilter =
        selectedFilter === "all" ||
        request.status.toLowerCase() === selectedFilter;

      return matchesSearch && matchesFilter;
    });
  }, [requests, search, selectedFilter]);

  // --------------------------------------------------
  // SUMMARY COUNTS
  // --------------------------------------------------

  const totalRequests = requests.length;

  const awaitingAction = requests.filter(
    (request) =>
      request.status === "submitted" ||
      request.status === "accepted"
  ).length;

  const inProgressCount = requests.filter(
    (request) => request.status === "in_progress"
  ).length;

  // --------------------------------------------------
  // AVAILABLE STATUS ACTIONS
  // --------------------------------------------------

  const renderStatusActions = () => {
    if (!selectedRequest) return null;

    const status = selectedRequest.status.toLowerCase();

    return (
      <View style={styles.actionSection}>
        <Text style={styles.sectionTitle}>
          Update Request Status
        </Text>

        <Text style={styles.actionDescription}>
          Choose the next action for this assigned request.
        </Text>

        {status === "submitted" && (
          <>
            <Pressable
              style={[
                styles.actionButton,
                styles.acceptButton,
              ]}
              disabled={updatingStatus}
              onPress={() =>
                handleStatusUpdate("accepted")
              }
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={19}
                color="#FFFFFF"
              />
              <Text style={styles.actionButtonText}>
                Accept Request
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.actionButton,
                styles.rejectButton,
              ]}
              disabled={updatingStatus}
              onPress={() =>
                handleStatusUpdate("rejected")
              }
            >
              <Ionicons
                name="close-circle-outline"
                size={19}
                color="#FFFFFF"
              />
              <Text style={styles.actionButtonText}>
                Reject Request
              </Text>
            </Pressable>
          </>
        )}

        {status === "accepted" && (
          <>
            <Pressable
              style={[
                styles.actionButton,
                styles.progressButton,
              ]}
              disabled={updatingStatus}
              onPress={() =>
                handleStatusUpdate("in_progress")
              }
            >
              <Ionicons
                name="play-circle-outline"
                size={19}
                color="#FFFFFF"
              />
              <Text style={styles.actionButtonText}>
                Start Work
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.actionButton,
                styles.rejectButton,
              ]}
              disabled={updatingStatus}
              onPress={() =>
                handleStatusUpdate("rejected")
              }
            >
              <Ionicons
                name="close-circle-outline"
                size={19}
                color="#FFFFFF"
              />
              <Text style={styles.actionButtonText}>
                Reject Request
              </Text>
            </Pressable>
          </>
        )}

        {status === "in_progress" && (
          <Pressable
            style={[
              styles.actionButton,
              styles.completeButton,
            ]}
            disabled={updatingStatus}
            onPress={() =>
              handleStatusUpdate("completed")
            }
          >
            <Ionicons
              name="checkmark-done-circle-outline"
              size={19}
              color="#FFFFFF"
            />
            <Text style={styles.actionButtonText}>
              Complete Request
            </Text>
          </Pressable>
        )}

        {updatingStatus && (
          <View style={styles.updatingContainer}>
            <ActivityIndicator
              size="small"
              color={colors.primary}
            />
            <Text style={styles.updatingText}>
              Updating request...
            </Text>
          </View>
        )}

        {!updatingStatus && (
          <>
            <Text style={styles.commentLabel}>
              Comment (Optional)
            </Text>

            <TextInput
              style={styles.commentInput}
              placeholder="Enter a comment about this status update..."
              placeholderTextColor={colors.secondaryText}
              value={comment}
              onChangeText={setComment}
              multiline
              maxLength={1000}
              textAlignVertical="top"
            />

            <Text style={styles.characterCount}>
              {comment.length}/1000
            </Text>
          </>
        )}
      </View>
    );
  };

  // --------------------------------------------------
  // REQUEST CARD
  // --------------------------------------------------

  const renderRequest = ({
    item,
  }: {
    item: StaffAssignedServiceRequest;
  }) => {
    const statusColor = getStatusColor(item.status);
    const priorityColor = getPriorityColor(item.priority);

    return (
      <Pressable
        style={styles.requestCard}
        onPress={() => openRequestDetails(item)}
      >
        <View style={styles.cardTop}>
          <View style={styles.requestIcon}>
            <Ionicons
              name="construct-outline"
              size={24}
              color={colors.primary}
            />
          </View>

          <View style={styles.cardTitleContainer}>
            <Text style={styles.requestTitle}>
              {item.title || "Untitled Request"}
            </Text>

            <Text style={styles.requestId}>
              Request #{item.request_id}
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={21}
            color={colors.secondaryText}
          />
        </View>

        <Text
          style={styles.description}
          numberOfLines={2}
        >
          {item.description || "No description provided."}
        </Text>

        <View style={styles.infoRow}>
          <Ionicons
            name="person-outline"
            size={16}
            color={colors.secondaryText}
          />
          <Text style={styles.infoText}>
            {item.requester_name || "Unknown requester"}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="grid-outline"
            size={16}
            color={colors.secondaryText}
          />
          <Text style={styles.infoText}>
            {item.category_name || "Uncategorized"}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="location-outline"
            size={16}
            color={colors.secondaryText}
          />
          <Text style={styles.infoText}>
            {item.location_description ||
              "Location not provided"}
          </Text>
        </View>

        <View style={styles.badgesRow}>
          <View
            style={[
              styles.badge,
              { backgroundColor: `${statusColor}20` },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: statusColor },
              ]}
            >
              {formatStatus(item.status)}
            </Text>
          </View>

          <View
            style={[
              styles.badge,
              { backgroundColor: `${priorityColor}20` },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: priorityColor },
              ]}
            >
              {formatStatus(item.priority)} Priority
            </Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Ionicons
            name="calendar-outline"
            size={14}
            color={colors.secondaryText}
          />
          <Text style={styles.dateText}>
            Assigned: {formatDate(item.assigned_at)}
          </Text>
        </View>

        <View style={styles.viewDetailsButton}>
          <Text style={styles.viewDetailsText}>
            View Details and Update Status
          </Text>

          <Ionicons
            name="arrow-forward"
            size={17}
            color={colors.primary}
          />
        </View>
      </Pressable>
    );
  };

  // --------------------------------------------------
  // EMPTY STATE
  // --------------------------------------------------

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons
        name="file-tray-outline"
        size={55}
        color={colors.secondaryText}
      />

      <Text style={styles.emptyTitle}>
        No Assigned Requests Found
      </Text>

      <Text style={styles.emptyDescription}>
        {search || selectedFilter !== "all"
          ? "Try changing your search or selected filter."
          : "You currently have no active service requests assigned to you."}
      </Text>
    </View>
  );

  // --------------------------------------------------
  // DETAILS MODAL
  // --------------------------------------------------

  const renderDetailsModal = () => (
    <Modal
      visible={detailsVisible}
      transparent
      animationType="slide"
      onRequestClose={closeDetails}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.detailsModal}>
          {/* MODAL HEADER */}

          <View style={styles.modalHeader}>
            <View style={styles.modalHeaderInfo}>
              <Text style={styles.modalTitle}>
                Request Details
              </Text>

              {selectedRequest && (
                <Text style={styles.modalSubtitle}>
                  Request #{selectedRequest.request_id}
                </Text>
              )}
            </View>

            <Pressable
              onPress={closeDetails}
              disabled={updatingStatus}
              style={styles.closeButton}
            >
              <Ionicons
                name="close"
                size={24}
                color={colors.secondaryText}
              />
            </Pressable>
          </View>

          <View style={styles.divider} />

          {detailsLoading ? (
            <View style={styles.detailsLoading}>
              <ActivityIndicator
                size="large"
                color={colors.primary}
              />
              <Text style={styles.loadingText}>
                Loading request details...
              </Text>
            </View>
          ) : detailsError && !selectedRequest ? (
            <View style={styles.detailsLoading}>
              <Ionicons
                name="alert-circle-outline"
                size={40}
                color="#DC2626"
              />
              <Text style={styles.errorText}>
                {detailsError}
              </Text>
            </View>
          ) : selectedRequest ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.detailsContent}
            >
              {/* REQUEST INFORMATION */}

              <View style={styles.detailsCard}>
                <Text style={styles.sectionTitle}>
                  Request Information
                </Text>

                <Text style={styles.detailsRequestTitle}>
                  {selectedRequest.title}
                </Text>

                <Text style={styles.detailsDescription}>
                  {selectedRequest.description}
                </Text>

                <View style={styles.divider} />

                <Text style={styles.detailLabel}>
                  Category
                </Text>
                <Text style={styles.detailValue}>
                  {selectedRequest.category_name ||
                    "Uncategorized"}
                </Text>

                <Text style={styles.detailLabel}>
                  Location
                </Text>
                <Text style={styles.detailValue}>
                  {selectedRequest.location_description ||
                    "Not provided"}
                </Text>

                <Text style={styles.detailLabel}>
                  Priority
                </Text>
                <Text
                  style={[
                    styles.detailValue,
                    {
                      color: getPriorityColor(
                        selectedRequest.priority
                      ),
                    },
                  ]}
                >
                  {formatStatus(selectedRequest.priority)}
                </Text>

                <Text style={styles.detailLabel}>
                  Current Status
                </Text>
                <Text
                  style={[
                    styles.detailValue,
                    {
                      color: getStatusColor(
                        selectedRequest.status
                      ),
                    },
                  ]}
                >
                  {formatStatus(selectedRequest.status)}
                </Text>
              </View>

              {/* REQUESTER INFORMATION */}

              <View style={styles.detailsCard}>
                <Text style={styles.sectionTitle}>
                  Requester Information
                </Text>

                <Text style={styles.detailLabel}>
                  Name
                </Text>
                <Text style={styles.detailValue}>
                  {selectedRequest.requester_name ||
                    "Unknown"}
                </Text>

                <Text style={styles.detailLabel}>
                  Email
                </Text>
                <Text style={styles.detailValue}>
                  {selectedRequest.requester_email ||
                    "Not available"}
                </Text>
              </View>

              {/* DATE INFORMATION */}

              <View style={styles.detailsCard}>
                <Text style={styles.sectionTitle}>
                  Date Information
                </Text>

                <Text style={styles.detailLabel}>
                  Submitted
                </Text>
                <Text style={styles.detailValue}>
                  {formatDate(selectedRequest.submitted_at)}
                </Text>

                <Text style={styles.detailLabel}>
                  Assigned
                </Text>
                <Text style={styles.detailValue}>
                  {formatDate(selectedRequest.assigned_at)}
                </Text>

                <Text style={styles.detailLabel}>
                  Last Updated
                </Text>
                <Text style={styles.detailValue}>
                  {formatDate(selectedRequest.updated_at)}
                </Text>
              </View>

              {/* STATUS HISTORY */}

              <View style={styles.detailsCard}>
                <Text style={styles.sectionTitle}>
                  Request Status History
                </Text>

                {requestHistory.length > 0 ? (
                  requestHistory.map((history, index) => (
                    <View
                      key={
                        history.history_id ??
                        `${history.request_id}-${index}`
                      }
                      style={styles.historyItem}
                    >
                      <View style={styles.historyIcon}>
                        <Ionicons
                          name="time-outline"
                          size={17}
                          color={colors.primary}
                        />
                      </View>

                      <View style={styles.historyContent}>
                        <Text style={styles.historyStatus}>
                          {history.old_status
                            ? `${formatStatus(
                                history.old_status
                              )} → `
                            : ""}
                          {formatStatus(history.new_status)}
                        </Text>

                        <Text style={styles.historyDate}>
                          {formatDate(history.changed_at)}
                        </Text>

                        {!!history.changed_by_name && (
                          <Text style={styles.historyComment}>
                            Updated by: {history.changed_by_name}
                          </Text>
                        )}

                        {!!history.comment && (
                          <Text style={styles.historyComment}>
                            Comment: {history.comment}
                          </Text>
                        )}
                      </View>
                    </View>
                  ))
                ) : (
                  <Text style={styles.noHistoryText}>
                    No status history is available yet.
                  </Text>
                )}
              </View>

              {/* STATUS UPDATE ERROR */}

              {!!detailsError && (
                <View style={styles.errorBox}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={19}
                    color="#DC2626"
                  />
                  <Text style={styles.errorText}>
                    {detailsError}
                  </Text>
                </View>
              )}

              {/* STAFF ACTIONS */}

              {renderStatusActions()}
            </ScrollView>
          ) : null}
        </View>
      </View>
    </Modal>
  );

  // --------------------------------------------------
  // LOADING SCREEN
  // --------------------------------------------------

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />

          <Text style={styles.loadingText}>
            Loading assigned service requests...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // --------------------------------------------------
  // MAIN UI
  // --------------------------------------------------

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={error ? [] : filteredRequests}
        keyExtractor={(item) => String(item.request_id)}
        renderItem={renderRequest}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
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
            {/* HEADER */}

            <View style={styles.pageHeader}>
              <Pressable
                onPress={() => navigation.goBack()}
                style={styles.backButton}
              >
                <Ionicons
                  name="arrow-back"
                  size={23}
                  color={colors.text}
                />
              </Pressable>

              <View style={styles.headerTextContainer}>
                <Text style={styles.pageTitle}>
                  Assigned Requests
                </Text>

                <Text style={styles.pageSubtitle}>
                  Manage your assigned service requests
                </Text>
              </View>
            </View>

            {/* SUMMARY */}

            <View style={styles.summaryContainer}>
              <View style={styles.summaryCard}>
                <View
                  style={[
                    styles.summaryIcon,
                    { backgroundColor: "#2563EB20" },
                  ]}
                >
                  <Ionicons
                    name="clipboard-outline"
                    size={22}
                    color="#2563EB"
                  />
                </View>

                <Text style={styles.summaryValue}>
                  {totalRequests}
                </Text>

                <Text style={styles.summaryTitle}>
                  Assigned
                </Text>
              </View>

              <View style={styles.summaryCard}>
                <View
                  style={[
                    styles.summaryIcon,
                    { backgroundColor: "#D9770620" },
                  ]}
                >
                  <Ionicons
                    name="time-outline"
                    size={22}
                    color="#D97706"
                  />
                </View>

                <Text style={styles.summaryValue}>
                  {awaitingAction}
                </Text>

                <Text style={styles.summaryTitle}>
                  Awaiting Action
                </Text>
              </View>

              <View style={styles.summaryCard}>
                <View
                  style={[
                    styles.summaryIcon,
                    { backgroundColor: "#0891B220" },
                  ]}
                >
                  <Ionicons
                    name="construct-outline"
                    size={22}
                    color="#0891B2"
                  />
                </View>

                <Text style={styles.summaryValue}>
                  {inProgressCount}
                </Text>

                <Text style={styles.summaryTitle}>
                  In Progress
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
                style={styles.searchInput}
                placeholder="Search title, category or request ID..."
                placeholderTextColor={colors.secondaryText}
                value={search}
                onChangeText={setSearch}
              />

              {!!search && (
                <Pressable onPress={() => setSearch("")}>
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color={colors.secondaryText}
                  />
                </Pressable>
              )}
            </View>

            {/* FILTERS */}

            <Text style={styles.sectionTitle}>
              Filter by Status
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterContainer}
            >
              {[
                { label: "All", value: "all" },
                { label: "Submitted", value: "submitted" },
                { label: "Accepted", value: "accepted" },
                {
                  label: "In Progress",
                  value: "in_progress",
                },
              ].map((filter) => {
                const active =
                  selectedFilter === filter.value;

                return (
                  <Pressable
                    key={filter.value}
                    onPress={() =>
                      setSelectedFilter(
                        filter.value as FilterValue
                      )
                    }
                    style={[
                      styles.filterChip,
                      active && styles.activeFilterChip,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        active &&
                          styles.activeFilterChipText,
                      ]}
                    >
                      {filter.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* LIST TITLE */}

            <View style={styles.listHeader}>
              <Text style={styles.sectionTitle}>
                My Assigned Requests
              </Text>

              <Text style={styles.resultCount}>
                {filteredRequests.length} found
              </Text>
            </View>

            {/* ERROR */}

            {!!error && (
              <View style={styles.errorBox}>
                <Ionicons
                  name="cloud-offline-outline"
                  size={23}
                  color="#DC2626"
                />

                <Text style={styles.errorText}>
                  {error}
                </Text>

                <Pressable
                  onPress={() => loadRequests()}
                >
                  <Text style={styles.retryText}>
                    Retry
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        }
      ListEmptyComponent={
  error ? undefined : renderEmpty()
}
      />

      {renderDetailsModal()}
    </SafeAreaView>
  );
};

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      gap: 12,
    },

    loadingText: {
      color: colors.secondaryText,
      fontSize: 14,
      marginTop: 10,
    },

    pageHeader: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 18,
      paddingTop: 15,
      paddingBottom: 18,
    },

    backButton: {
      width: 42,
      height: 42,
      borderRadius: 13,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      marginRight: 12,
    },

    headerTextContainer: {
      flex: 1,
    },

    pageTitle: {
      fontSize: 21,
      fontWeight: "800",
      color: colors.text,
    },

    pageSubtitle: {
      fontSize: 12,
      color: colors.secondaryText,
      marginTop: 4,
    },

    summaryContainer: {
      flexDirection: "row",
      paddingHorizontal: 12,
      gap: 9,
      marginBottom: 22,
    },

    summaryCard: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 15,
      paddingVertical: 15,
      paddingHorizontal: 7,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },

    summaryIcon: {
      width: 38,
      height: 38,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 8,
    },

    summaryValue: {
      fontSize: 22,
      fontWeight: "800",
      color: colors.text,
    },

    summaryTitle: {
      fontSize: 10,
      fontWeight: "600",
      color: colors.secondaryText,
      textAlign: "center",
      marginTop: 4,
    },

    searchContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 13,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 13,
      marginHorizontal: 16,
      marginBottom: 20,
      height: 49,
      gap: 9,
    },

    searchInput: {
      flex: 1,
      color: colors.text,
      fontSize: 13,
    },

    sectionTitle: {
      fontSize: 16,
      fontWeight: "800",
      color: colors.text,
      marginHorizontal: 17,
      marginBottom: 12,
    },

    filterContainer: {
      paddingHorizontal: 16,
      paddingBottom: 19,
      gap: 8,
    },

    filterChip: {
      paddingHorizontal: 15,
      paddingVertical: 9,
      borderRadius: 20,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },

    activeFilterChip: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },

    filterChipText: {
      color: colors.secondaryText,
      fontSize: 12,
      fontWeight: "600",
    },

    activeFilterChipText: {
      color: "#FFFFFF",
    },

    listHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingRight: 17,
      marginTop: 3,
    },

    resultCount: {
      color: colors.secondaryText,
      fontSize: 12,
    },

    listContent: {
      paddingBottom: 30,
    },

    requestCard: {
      backgroundColor: colors.card,
      marginHorizontal: 16,
      marginBottom: 14,
      borderRadius: 17,
      padding: 15,
      borderWidth: 1,
      borderColor: colors.border,
    },

    cardTop: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
    },

    requestIcon: {
      width: 43,
      height: 43,
      borderRadius: 13,
      backgroundColor: `${colors.primary}15`,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 11,
    },

    cardTitleContainer: {
      flex: 1,
    },

    requestTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "800",
    },

    requestId: {
      color: colors.secondaryText,
      fontSize: 11,
      marginTop: 4,
    },

    description: {
      color: colors.secondaryText,
      fontSize: 13,
      lineHeight: 20,
      marginBottom: 13,
    },

    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 9,
    },

    infoText: {
      flex: 1,
      color: colors.secondaryText,
      fontSize: 12,
    },

    badgesRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 8,
      marginBottom: 12,
    },

    badge: {
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 20,
    },

    badgeText: {
      fontSize: 11,
      fontWeight: "700",
    },

    cardFooter: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 11,
    },

    dateText: {
      fontSize: 11,
      color: colors.secondaryText,
    },

    viewDetailsButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 13,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },

    viewDetailsText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: "700",
    },

    emptyContainer: {
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 30,
      paddingVertical: 45,
    },

    emptyTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "800",
      marginTop: 14,
    },

    emptyDescription: {
      color: colors.secondaryText,
      fontSize: 13,
      lineHeight: 20,
      textAlign: "center",
      marginTop: 8,
    },

    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.55)",
      justifyContent: "flex-end",
    },

    detailsModal: {
      height: "92%",
      backgroundColor: colors.background,
      borderTopLeftRadius: 23,
      borderTopRightRadius: 23,
      overflow: "hidden",
    },

    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 19,
      paddingVertical: 17,
    },

    modalHeaderInfo: {
      flex: 1,
    },

    modalTitle: {
      color: colors.text,
      fontSize: 19,
      fontWeight: "800",
    },

    modalSubtitle: {
      color: colors.secondaryText,
      fontSize: 12,
      marginTop: 4,
    },

    closeButton: {
      width: 38,
      height: 38,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 12,
      backgroundColor: colors.card,
    },

    divider: {
      height: 1,
      backgroundColor: colors.border,
    },

    detailsContent: {
      padding: 16,
      paddingBottom: 35,
    },

    detailsLoading: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 25,
      gap: 12,
    },

    detailsCard: {
      backgroundColor: colors.card,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 15,
      marginBottom: 14,
    },

    detailsRequestTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: "800",
      marginBottom: 9,
    },

    detailsDescription: {
      color: colors.secondaryText,
      fontSize: 13,
      lineHeight: 21,
      marginBottom: 13,
    },

    detailLabel: {
      color: colors.secondaryText,
      fontSize: 11,
      fontWeight: "600",
      marginTop: 12,
      marginBottom: 4,
    },

    detailValue: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "600",
    },

    historyItem: {
      flexDirection: "row",
      marginTop: 15,
      gap: 11,
    },

    historyIcon: {
      width: 32,
      height: 32,
      borderRadius: 10,
      backgroundColor: `${colors.primary}15`,
      alignItems: "center",
      justifyContent: "center",
    },

    historyContent: {
      flex: 1,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    historyStatus: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "700",
    },

    historyDate: {
      color: colors.secondaryText,
      fontSize: 11,
      marginTop: 5,
    },

    historyComment: {
      color: colors.secondaryText,
      fontSize: 12,
      marginTop: 5,
      lineHeight: 18,
    },

    noHistoryText: {
      color: colors.secondaryText,
      fontSize: 12,
      marginTop: 8,
    },

    actionSection: {
      backgroundColor: colors.card,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 15,
      marginBottom: 15,
    },

    actionDescription: {
      color: colors.secondaryText,
      fontSize: 12,
      marginHorizontal: 17,
      marginBottom: 13,
    },

    actionButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      minHeight: 46,
      borderRadius: 11,
      marginBottom: 10,
      paddingHorizontal: 12,
    },

    acceptButton: {
      backgroundColor: "#0891B2",
    },

    progressButton: {
      backgroundColor: "#D97706",
    },

    completeButton: {
      backgroundColor: "#16A34A",
    },

    rejectButton: {
      backgroundColor: "#DC2626",
    },

    actionButtonText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "800",
    },

    commentLabel: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "700",
      marginTop: 7,
      marginBottom: 8,
    },

    commentInput: {
      minHeight: 85,
      backgroundColor: colors.background,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 11,
      color: colors.text,
      fontSize: 13,
    },

    characterCount: {
      color: colors.secondaryText,
      fontSize: 10,
      textAlign: "right",
      marginTop: 5,
    },

    updatingContainer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      padding: 12,
    },

    updatingText: {
      color: colors.secondaryText,
      fontSize: 12,
    },

    errorBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      backgroundColor: "#DC262615",
      padding: 12,
      borderRadius: 10,
      marginHorizontal: 16,
      marginBottom: 12,
    },

    errorText: {
      flex: 1,
      color: "#DC2626",
      fontSize: 12,
      lineHeight: 18,
    },

    retryText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: "800",
    },
  });

export default AssignedServiceRequestsScreen;
