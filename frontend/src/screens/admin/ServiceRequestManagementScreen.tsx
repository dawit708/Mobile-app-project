
import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
  ActivityIndicator,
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

import apiClient from "../../api/apiClient";
import { useTheme } from "../../context/ThemeContext";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type ServiceRequest = {
  request_id: number;
  client_request_id?: string | null;
  user_id: number;
  category_id?: number | null;
  title: string;
  description: string;
  priority: string;
  status: string;
  location_description?: string | null;
  submitted_at: string;
  updated_at: string;
  completed_at?: string | null;
  category_name?: string | null;
  requester_name?: string | null;
  requester_email?: string | null;
  response_count?: number;
  latest_admin_response?: string | null;
  latest_response_at?: string | null;
};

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

type AdminResponse = {
  response_id: number;
  request_id: number;
  admin_id: number;
  response_message: string;
  created_at: string;
  admin_name?: string | null;
};

type RequestDetailsResponse = {
  request: ServiceRequest;
  history: RequestHistory[];
  responses?: AdminResponse[];
};

type ThemeColors = {
  background: string;
  text: string;
  secondaryText: string;
  primary: string;
  card: string;
  border: string;
};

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

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case "submitted":
      return "#2563EB";
    case "assigned":
      return "#7C3AED";
    case "accepted":
      return "#0891B2";
    case "in_progress":
    case "in progress":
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

// --------------------------------------------------
// MAIN SCREEN
// --------------------------------------------------

const ServiceRequestManagementScreen = () => {
  const { colors } = useTheme();

  const styles = useMemo(
    () => createStyles(colors),
    [colors]
  );

  // --------------------------------------------------
  // MAIN REQUEST DATA
  // --------------------------------------------------

  const [requests, setRequests] = useState<ServiceRequest[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // --------------------------------------------------
  // SEARCH AND FILTERS
  // --------------------------------------------------

  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");

  // --------------------------------------------------
  // REQUEST DETAILS
  // --------------------------------------------------

  const [detailsVisible, setDetailsVisible] = useState(false);

  const [selectedRequest, setSelectedRequest] =
    useState<ServiceRequest | null>(null);

  const [requestHistory, setRequestHistory] =
    useState<RequestHistory[]>([]);

  const [requestResponses, setRequestResponses] =
    useState<AdminResponse[]>([]);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // --------------------------------------------------
  // ADMIN RESPONSE
  // --------------------------------------------------

  const [responseMessage, setResponseMessage] = useState("");
  const [sendingResponse, setSendingResponse] = useState(false);
  const [responseError, setResponseError] = useState("");
  const [responseSuccess, setResponseSuccess] = useState("");

  // --------------------------------------------------
  // LOAD ALL REQUESTS
  // --------------------------------------------------

  const loadRequests = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      setError("");

      const response = await apiClient.get(
        "/service-requests/admin/all"
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message ||
            "Failed to retrieve service requests."
        );
      }

      const data = response.data?.data;

      if (!Array.isArray(data)) {
        throw new Error("Invalid service request response.");
      }

      setRequests(data);
    } catch (err: any) {
      console.error(
        "Load service requests error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load service requests."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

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

  const loadRequestDetails = async (
    requestId: number,
    showLoader = true
  ) => {
    try {
      if (showLoader) {
        setDetailsLoading(true);
      }

      setDetailsError("");
      setResponseError("");
      setResponseSuccess("");

      const response = await apiClient.get(
        `/service-requests/${requestId}`
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message ||
            "Failed to load request details."
        );
      }

      const details: RequestDetailsResponse =
        response.data.data;

      if (!details?.request) {
        throw new Error("Request details were not returned.");
      }

      setSelectedRequest(details.request);

      setRequestHistory(
        Array.isArray(details.history)
          ? details.history
          : []
      );

      setRequestResponses(
        Array.isArray(details.responses)
          ? details.responses
          : []
      );
    } catch (err: any) {
      console.error(
        "Request details error:",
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

  const openRequestDetails = async (request: ServiceRequest) => {
    setSelectedRequest(request);

    setRequestHistory([]);
    setRequestResponses([]);

    setResponseMessage("");
    setResponseError("");
    setResponseSuccess("");
    setDetailsError("");

    setDetailsVisible(true);

    await loadRequestDetails(request.request_id);
  };

  // --------------------------------------------------
  // SEND ADMIN RESPONSE
  // --------------------------------------------------

  const handleSendResponse = async () => {
    if (!selectedRequest) {
      return;
    }

    const message = responseMessage.trim();

    if (!message) {
      setResponseError("Please enter a response message.");
      return;
    }

    if (message.length > 5000) {
      setResponseError(
        "Your response cannot exceed 5000 characters."
      );
      return;
    }

    try {
      setSendingResponse(true);
      setResponseError("");
      setResponseSuccess("");

      const response = await apiClient.post(
        `/service-requests/${selectedRequest.request_id}/responses`,
        {
          response_message: message,
        }
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message ||
            "Failed to send admin response."
        );
      }

      // Clear the input after successful submission.
      setResponseMessage("");

      setResponseSuccess(
        "Your response was submitted successfully."
      );

      // Refresh request details and response history.
      await loadRequestDetails(
        selectedRequest.request_id,
        false
      );

      // Refresh the main request list and response counts.
      await loadRequests(false);
    } catch (err: any) {
      console.error(
        "Send admin response error:",
        err.response?.data || err.message
      );

      setResponseError(
        err.response?.data?.message ||
          err.message ||
          "Unable to send your response."
      );
    } finally {
      setSendingResponse(false);
    }
  };

  // --------------------------------------------------
  // CLOSE DETAILS
  // --------------------------------------------------

  const closeDetails = () => {
    setDetailsVisible(false);

    setSelectedRequest(null);
    setRequestHistory([]);
    setRequestResponses([]);

    setResponseMessage("");
    setResponseError("");
    setResponseSuccess("");
    setDetailsError("");
  };

  // --------------------------------------------------
  // SEARCH AND FILTER
  // --------------------------------------------------

  const statusOptions = useMemo(() => {
    const statuses = Array.from(
      new Set(
        requests
          .map((request) => request.status)
          .filter(Boolean)
      )
    );

    return ["all", ...statuses];
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return requests.filter((request) => {
      const matchesSearch =
        !keyword ||
        String(request.request_id).includes(keyword) ||
        request.title?.toLowerCase().includes(keyword) ||
        request.description?.toLowerCase().includes(keyword) ||
        request.requester_name?.toLowerCase().includes(keyword) ||
        request.requester_email?.toLowerCase().includes(keyword) ||
        request.category_name?.toLowerCase().includes(keyword);

      const matchesStatus =
        selectedStatus === "all" ||
        request.status === selectedStatus;

      const matchesPriority =
        selectedPriority === "all" ||
        request.priority === selectedPriority;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority
      );
    });
  }, [
    requests,
    search,
    selectedStatus,
    selectedPriority,
  ]);

  // --------------------------------------------------
  // SUMMARY COUNTS
  // --------------------------------------------------

  const totalRequests = requests.length;

  const submittedCount = requests.filter(
    (request) =>
      request.status.toLowerCase() === "submitted"
  ).length;

  const completedCount = requests.filter(
    (request) =>
      request.status.toLowerCase() === "completed"
  ).length;

  const highPriorityCount = requests.filter(
    (request) =>
      request.priority.toLowerCase() === "high"
  ).length;

  // --------------------------------------------------
// CLEAR FILTERS
// --------------------------------------------------

const clearFilters = () => {
  setSearch("");
  setSelectedStatus("all");
  setSelectedPriority("all");
};
  // --------------------------------------------------
  // REQUEST CARD
  // --------------------------------------------------

  const renderRequest = ({
    item,
  }: {
    item: ServiceRequest;
  }) => {
    return (
      <Pressable
        style={styles.requestCard}
        onPress={() => openRequestDetails(item)}
      >
        <View style={styles.requestHeader}>
          <View style={styles.requestTitleContainer}>
            <Text style={styles.requestId}>
              REQUEST #{item.request_id}
            </Text>

            <Text style={styles.requestTitle}>
              {item.title}
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={22}
            color={colors.secondaryText}
          />
        </View>

        <Text
          style={styles.requestDescription}
          numberOfLines={2}
        >
          {item.description}
        </Text>

        <View style={styles.requestInfoRow}>
          <View style={styles.infoItem}>
            <Ionicons
              name="person-outline"
              size={15}
              color={colors.secondaryText}
            />

            <Text style={styles.infoText} numberOfLines={1}>
              {item.requester_name || "Unknown requester"}
            </Text>
          </View>

          <View style={styles.infoItem}>
            <Ionicons
              name="grid-outline"
              size={15}
              color={colors.secondaryText}
            />

            <Text style={styles.infoText} numberOfLines={1}>
              {item.category_name || "Uncategorized"}
            </Text>
          </View>
        </View>

        <View style={styles.badgesRow}>
          <View
            style={[
              styles.badge,
              {
                backgroundColor:
                  getStatusColor(item.status) + "20",
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: getStatusColor(item.status) },
              ]}
            >
              {formatStatus(item.status)}
            </Text>
          </View>

          <View
            style={[
              styles.badge,
              {
                backgroundColor:
                  getPriorityColor(item.priority) + "20",
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: getPriorityColor(item.priority) },
              ]}
            >
              {formatStatus(item.priority)} Priority
            </Text>
          </View>
        </View>

        {!!item.response_count && item.response_count > 0 && (
          <View style={styles.responseCountRow}>
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={15}
              color={colors.primary}
            />

            <Text style={styles.responseCountText}>
              {item.response_count} admin response(s)
            </Text>
          </View>
        )}

        <View style={styles.requestFooter}>
          <Ionicons
            name="calendar-outline"
            size={14}
            color={colors.secondaryText}
          />

          <Text style={styles.dateText}>
            {formatDate(item.submitted_at)}
          </Text>
        </View>
      </Pressable>
    );
  };

  // --------------------------------------------------
  // SUMMARY CARD
  // --------------------------------------------------

  const renderSummaryCard = (
    title: string,
    value: number,
    icon: keyof typeof Ionicons.glyphMap,
    iconColor: string
  ) => {
    return (
      <View style={styles.summaryCard}>
        <View
          style={[
            styles.summaryIcon,
            { backgroundColor: iconColor + "20" },
          ]}
        >
          <Ionicons
            name={icon}
            size={22}
            color={iconColor}
          />
        </View>

        <Text style={styles.summaryValue}>
          {value}
        </Text>

        <Text style={styles.summaryTitle}>
          {title}
        </Text>
      </View>
    );
  };

  // --------------------------------------------------
  // FILTER CHIP
  // --------------------------------------------------

  const renderFilterChip = (
    label: string,
    selected: boolean,
    onPress: () => void
  ) => (
    <Pressable
      key={label}
      onPress={onPress}
      style={[
        styles.filterChip,
        selected && styles.activeFilterChip,
      ]}
    >
      <Text
        style={[
          styles.filterChipText,
          selected && styles.activeFilterChipText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );

  // --------------------------------------------------
  // ADMIN RESPONSE CARD
  // --------------------------------------------------

  const renderAdminResponse = (
    response: AdminResponse,
    index: number
  ) => {
    return (
      <View
        key={
          response.response_id ??
          `${response.request_id}-${response.created_at}-${index}`
        }
        style={styles.responseCard}
      >
        <View style={styles.responseHeader}>
          <View style={styles.responseIcon}>
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={18}
              color={colors.primary}
            />
          </View>

          <View style={styles.responseHeaderInfo}>
            <Text style={styles.responseAdminName}>
              {response.admin_name || "Administrator"}
            </Text>

            <Text style={styles.responseDate}>
              {formatDate(response.created_at)}
            </Text>
          </View>
        </View>

        <Text style={styles.responseMessage}>
          {response.response_message}
        </Text>
      </View>
    );
  };

  // --------------------------------------------------
  // REQUEST DETAILS MODAL
  // --------------------------------------------------

  const renderDetailsModal = () => (
    <Modal
      visible={detailsVisible}
      animationType="slide"
      transparent
      onRequestClose={closeDetails}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.detailsModal}>
          {/* MODAL HEADER */}

          <View style={styles.modalHeader}>
            <View>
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
              style={styles.closeButton}
            >
              <Ionicons
                name="close"
                size={24}
                color={colors.text}
              />
            </Pressable>
          </View>

          {/* LOADING */}

          {detailsLoading ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator
                size="large"
                color={colors.primary}
              />

              <Text style={styles.loadingText}>
                Loading request details...
              </Text>
            </View>
          ) : detailsError ? (
            <View style={styles.centerContainer}>
              <Ionicons
                name="alert-circle-outline"
                size={42}
                color="#DC2626"
              />

              <Text style={styles.errorText}>
                {detailsError}
              </Text>

              <Pressable
                style={styles.retryButton}
                onPress={() =>
                  selectedRequest &&
                  loadRequestDetails(selectedRequest.request_id)
                }
              >
                <Text style={styles.retryButtonText}>
                  Try Again
                </Text>
              </Pressable>
            </View>
          ) : selectedRequest ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.modalContent}
            >
              {/* REQUEST INFORMATION */}

              <Text style={styles.sectionTitle}>
                Request Information
              </Text>

              <View style={styles.detailCard}>
                <Text style={styles.detailLabel}>
                  Title
                </Text>

                <Text style={styles.detailValue}>
                  {selectedRequest.title}
                </Text>

                <Text style={styles.detailLabel}>
                  Description
                </Text>

                <Text style={styles.detailValue}>
                  {selectedRequest.description}
                </Text>

                <Text style={styles.detailLabel}>
                  Category
                </Text>

                <Text style={styles.detailValue}>
                  {selectedRequest.category_name || "Uncategorized"}
                </Text>

                <Text style={styles.detailLabel}>
                  Location
                </Text>

                <Text style={styles.detailValue}>
                  {selectedRequest.location_description || "Not provided"}
                </Text>
              </View>

              {/* REQUESTER INFORMATION */}

              <Text style={styles.sectionTitle}>
                Requester Information
              </Text>

              <View style={styles.detailCard}>
                <Text style={styles.detailLabel}>
                  Name
                </Text>

                <Text style={styles.detailValue}>
                  {selectedRequest.requester_name || "Not available"}
                </Text>

                <Text style={styles.detailLabel}>
                  Email
                </Text>

                <Text style={styles.detailValue}>
                  {selectedRequest.requester_email || "Not available"}
                </Text>

                <Text style={styles.detailLabel}>
                  User ID
                </Text>

                <Text style={styles.detailValue}>
                  {selectedRequest.user_id}
                </Text>
              </View>

              {/* REQUEST STATUS */}

              <Text style={styles.sectionTitle}>
                Request Status
              </Text>

              <View style={styles.detailCard}>
                <View style={styles.detailBadgeRow}>
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor:
                          getStatusColor(selectedRequest.status) + "20",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        {
                          color: getStatusColor(selectedRequest.status),
                        },
                      ]}
                    >
                      {formatStatus(selectedRequest.status)}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor:
                          getPriorityColor(selectedRequest.priority) + "20",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        {
                          color: getPriorityColor(selectedRequest.priority),
                        },
                      ]}
                    >
                      {formatStatus(selectedRequest.priority)} Priority
                    </Text>
                  </View>
                </View>

                <Text style={styles.detailLabel}>
                  Submitted At
                </Text>

                <Text style={styles.detailValue}>
                  {formatDate(selectedRequest.submitted_at)}
                </Text>

                <Text style={styles.detailLabel}>
                  Last Updated
                </Text>

                <Text style={styles.detailValue}>
                  {formatDate(selectedRequest.updated_at)}
                </Text>

                <Text style={styles.detailLabel}>
                  Completed At
                </Text>

                <Text style={styles.detailValue}>
                  {formatDate(selectedRequest.completed_at)}
                </Text>
              </View>

              {/* STATUS HISTORY */}

              <Text style={styles.sectionTitle}>
                Status History
              </Text>

              {requestHistory.length === 0 ? (
                <View style={styles.emptyHistory}>
                  <Ionicons
                    name="time-outline"
                    size={30}
                    color={colors.secondaryText}
                  />

                  <Text style={styles.emptyText}>
                    No status history available.
                  </Text>
                </View>
              ) : (
                requestHistory.map((history, index) => (
                  <View
                    key={
                      history.history_id ??
                      `${history.request_id}-${history.changed_at}-${index}`
                    }
                    style={styles.historyCard}
                  >
                    <View style={styles.historyTopRow}>
                      <View style={styles.historyIcon}>
                        <Ionicons
                          name="time-outline"
                          size={17}
                          color={colors.primary}
                        />
                      </View>

                      <View style={styles.historyMain}>
                        <Text style={styles.historyStatus}>
                          {history.old_status
                            ? `${formatStatus(history.old_status)} → `
                            : ""}
                          {formatStatus(history.new_status)}
                        </Text>

                        <Text style={styles.historyDate}>
                          {formatDate(history.changed_at)}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.historyUser}>
                      Changed by: {history.changed_by_name || "Unknown"}
                    </Text>

                    {!!history.comment && (
                      <Text style={styles.historyComment}>
                        {history.comment}
                      </Text>
                    )}
                  </View>
                ))
              )}

              {/* ADMIN RESPONSE HISTORY */}

              <Text style={styles.sectionTitle}>
                Admin Response History
              </Text>

              {requestResponses.length === 0 ? (
                <View style={styles.emptyHistory}>
                  <Ionicons
                    name="chatbubbles-outline"
                    size={30}
                    color={colors.secondaryText}
                  />

                  <Text style={styles.emptyText}>
                    No admin responses yet.
                  </Text>
                </View>
              ) : (
                requestResponses.map(renderAdminResponse)
              )}

              {/* SEND ADMIN RESPONSE */}

              <Text style={styles.sectionTitle}>
                Send Response to Requester
              </Text>

              <View style={styles.responseForm}>
                <Text style={styles.responseFormDescription}>
                  Write a response to the person who submitted this request.
                </Text>

                <TextInput
                  style={styles.responseInput}
                  placeholder="Write your response here..."
                  placeholderTextColor={colors.secondaryText}
                  value={responseMessage}
                  onChangeText={(value) => {
                    setResponseMessage(value);
                    setResponseError("");
                    setResponseSuccess("");
                  }}
                  multiline
                  textAlignVertical="top"
                  maxLength={5000}
                  editable={!sendingResponse}
                />

                <Text style={styles.characterCount}>
                  {responseMessage.length}/5000 characters
                </Text>

                {!!responseError && (
                  <View style={styles.responseErrorBox}>
                    <Ionicons
                      name="alert-circle-outline"
                      size={17}
                      color="#DC2626"
                    />

                    <Text style={styles.responseErrorText}>
                      {responseError}
                    </Text>
                  </View>
                )}

                {!!responseSuccess && (
                  <View style={styles.responseSuccessBox}>
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={17}
                      color="#16A34A"
                    />

                    <Text style={styles.responseSuccessText}>
                      {responseSuccess}
                    </Text>
                  </View>
                )}

                <Pressable
                  style={[
                    styles.sendResponseButton,
                    sendingResponse && styles.disabledButton,
                  ]}
                  onPress={handleSendResponse}
                  disabled={sendingResponse}
                >
                  {sendingResponse ? (
                    <ActivityIndicator
                      size="small"
                      color="#FFFFFF"
                    />
                  ) : (
                    <Ionicons
                      name="send-outline"
                      size={18}
                      color="#FFFFFF"
                    />
                  )}

                  <Text style={styles.sendResponseButtonText}>
                    {sendingResponse
                      ? "Sending Response..."
                      : "Send Admin Response"}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          ) : (
            <View style={styles.centerContainer}>
              <Text style={styles.emptyText}>
                No request selected.
              </Text>
            </View>
          )}

          {/* CLOSE BUTTON */}

          <Pressable
            style={styles.modalCloseButton}
            onPress={closeDetails}
          >
            <Text style={styles.modalCloseButtonText}>
              Close
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );

  // --------------------------------------------------
  // MAIN RENDER
  // --------------------------------------------------

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            Service Requests
          </Text>

          <Text style={styles.headerSubtitle}>
            Manage and monitor campus service requests
          </Text>
        </View>

        <Pressable
          onPress={() => loadRequests()}
          style={styles.refreshButton}
        >
          <Ionicons
            name="refresh"
            size={21}
            color={colors.primary}
          />
        </Pressable>
      </View>

      {/* REQUEST LIST */}

      <FlatList
        data={filteredRequests}
        keyExtractor={(item) => String(item.request_id)}
        renderItem={renderRequest}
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
            {/* SUMMARY CARDS */}

            <View style={styles.summaryGrid}>
              {renderSummaryCard(
                "Total Requests",
                totalRequests,
                "document-text-outline",
                colors.primary
              )}

              {renderSummaryCard(
                "Submitted",
                submittedCount,
                "time-outline",
                "#2563EB"
              )}

              {renderSummaryCard(
                "Completed",
                completedCount,
                "checkmark-circle-outline",
                "#16A34A"
              )}

              {renderSummaryCard(
                "High Priority",
                highPriorityCount,
                "alert-circle-outline",
                "#DC2626"
              )}
            </View>

            {/* SEARCH */}

            <View style={styles.searchContainer}>
              <Ionicons
                name="search"
                size={20}
                color={colors.secondaryText}
              />

              <TextInput
                style={styles.searchInput}
                placeholder="Search requests, students, categories..."
                placeholderTextColor={colors.secondaryText}
                value={search}
                onChangeText={setSearch}
                returnKeyType="search"
              />

              {search.length > 0 && (
                <Pressable onPress={() => setSearch("")}>
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color={colors.secondaryText}
                  />
                </Pressable>
              )}
            </View>

            {/* STATUS FILTER */}

            <Text style={styles.filterTitle}>
              Filter by Status
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersContainer}
            >
              {statusOptions.map((status) =>
                renderFilterChip(
                  status === "all"
                    ? "All"
                    : formatStatus(status),
                  selectedStatus === status,
                  () => setSelectedStatus(status)
                )
              )}
            </ScrollView>

            {/* PRIORITY FILTER */}

            <Text style={styles.filterTitle}>
              Filter by Priority
            </Text>

            <View style={styles.priorityFilters}>
              {["all", "high", "normal", "low"].map((priority) =>
                renderFilterChip(
                  priority === "all"
                    ? "All"
                    : formatStatus(priority),
                  selectedPriority === priority,
                  () => setSelectedPriority(priority)
                )
              )}
            </View>

            {/* RESULTS HEADER */}

            <View style={styles.resultsHeader}>
              <View>
                <Text style={styles.resultsTitle}>
                  All Service Requests
                </Text>

                <Text style={styles.resultsSubtitle}>
                  {filteredRequests.length} request(s) found
                </Text>
              </View>

              <Pressable onPress={clearFilters}>
                <Text style={styles.clearFilters}>
                  Clear Filters
                </Text>
              </Pressable>
            </View>

            {/* ERROR */}

            {error !== "" && !loading && (
              <View style={styles.errorContainer}>
                <Ionicons
                  name="alert-circle-outline"
                  size={20}
                  color="#DC2626"
                />

                <Text style={styles.errorMessage}>
                  {error}
                </Text>

                <Pressable onPress={() => loadRequests()}>
                  <Text style={styles.retryText}>
                    Retry
                  </Text>
                </Pressable>
              </View>
            )}

            {/* LOADING */}

            {loading && (
              <View style={styles.centerContainer}>
                <ActivityIndicator
                  size="large"
                  color={colors.primary}
                />

                <Text style={styles.loadingText}>
                  Loading service requests...
                </Text>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          !loading && !error ? (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="clipboard-outline"
                size={45}
                color={colors.secondaryText}
              />

              <Text style={styles.emptyTitle}>
                No Service Requests Found
              </Text>

              <Text style={styles.emptyDescription}>
                There are currently no service requests to display.
              </Text>
            </View>
          ) : <></>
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

    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 18,
      paddingVertical: 16,
    },

    headerTitle: {
      fontSize: 23,
      fontWeight: "bold",
      color: colors.text,
    },

    headerSubtitle: {
      fontSize: 13,
      color: colors.secondaryText,
      marginTop: 4,
    },

    refreshButton: {
      width: 42,
      height: 42,
      borderRadius: 12,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },

    listContent: {
      paddingHorizontal: 16,
      paddingBottom: 35,
      flexGrow: 1,
    },

    summaryGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      marginBottom: 18,
    },

    summaryCard: {
      width: "48.5%",
      backgroundColor: colors.card,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 14,
      marginBottom: 10,
    },

    summaryIcon: {
      width: 38,
      height: 38,
      borderRadius: 11,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 10,
    },

    summaryValue: {
      fontSize: 25,
      fontWeight: "bold",
      color: colors.text,
    },

    summaryTitle: {
      fontSize: 12,
      color: colors.secondaryText,
      marginTop: 4,
    },

    searchContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 13,
      height: 49,
      marginBottom: 18,
    },

    searchInput: {
      flex: 1,
      color: colors.text,
      fontSize: 14,
      marginLeft: 9,
      paddingVertical: 0,
    },

    filterTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "600",
      marginBottom: 10,
    },

    filtersContainer: {
      paddingBottom: 15,
      gap: 8,
    },

    priorityFilters: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginBottom: 18,
    },

    filterChip: {
      paddingHorizontal: 15,
      paddingVertical: 9,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
    },

    activeFilterChip: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },

    filterChipText: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.text,
    },

    activeFilterChipText: {
      color: "#FFFFFF",
    },

    resultsHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12,
      marginTop: 4,
    },

    resultsTitle: {
      fontSize: 17,
      fontWeight: "bold",
      color: colors.text,
    },

    resultsSubtitle: {
      fontSize: 12,
      color: colors.secondaryText,
      marginTop: 3,
    },

    clearFilters: {
      fontSize: 12,
      color: colors.primary,
      fontWeight: "600",
    },

    requestCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 15,
      padding: 15,
      marginBottom: 12,
    },

    requestHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    requestTitleContainer: {
      flex: 1,
      marginRight: 10,
    },

    requestId: {
      fontSize: 10,
      fontWeight: "bold",
      color: colors.primary,
      marginBottom: 5,
    },

    requestTitle: {
      fontSize: 16,
      fontWeight: "bold",
      color: colors.text,
    },

    requestDescription: {
      fontSize: 13,
      lineHeight: 20,
      color: colors.secondaryText,
      marginTop: 9,
    },

    requestInfoRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 14,
      marginTop: 13,
    },

    infoItem: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
    },

    infoText: {
      color: colors.secondaryText,
      fontSize: 11,
      marginLeft: 5,
      flexShrink: 1,
    },

    badgesRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 14,
    },

    badge: {
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 6,
    },

    badgeText: {
      fontSize: 11,
      fontWeight: "700",
    },

    responseCountRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 11,
      gap: 6,
    },

    responseCountText: {
      fontSize: 11,
      color: colors.primary,
      fontWeight: "600",
    },

    requestFooter: {
      flexDirection: "row",
      alignItems: "center",
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 11,
      marginTop: 13,
    },

    dateText: {
      fontSize: 11,
      color: colors.secondaryText,
      marginLeft: 6,
    },

    centerContainer: {
      padding: 25,
      alignItems: "center",
      justifyContent: "center",
    },

    loadingText: {
      color: colors.secondaryText,
      fontSize: 13,
      marginTop: 12,
    },

    errorContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#DC262610",
      borderRadius: 10,
      padding: 12,
      marginBottom: 14,
      gap: 8,
    },

    errorMessage: {
      flex: 1,
      color: "#DC2626",
      fontSize: 12,
    },

    errorText: {
      color: "#DC2626",
      fontSize: 13,
      textAlign: "center",
      marginTop: 12,
    },

    retryText: {
      color: colors.primary,
      fontWeight: "bold",
      fontSize: 12,
    },

    retryButton: {
      marginTop: 15,
      paddingHorizontal: 20,
      paddingVertical: 10,
      backgroundColor: colors.primary,
      borderRadius: 9,
    },

    retryButtonText: {
      color: "#FFFFFF",
      fontWeight: "bold",
    },

    emptyContainer: {
      alignItems: "center",
      paddingHorizontal: 20,
      paddingVertical: 45,
    },

    emptyTitle: {
      fontSize: 17,
      fontWeight: "bold",
      color: colors.text,
      marginTop: 14,
    },

    emptyDescription: {
      fontSize: 13,
      color: colors.secondaryText,
      textAlign: "center",
      marginTop: 7,
      lineHeight: 20,
    },

    emptyText: {
      color: colors.secondaryText,
      fontSize: 12,
      marginTop: 8,
      textAlign: "center",
    },

    // ----------------------------------------------
    // MODAL
    // ----------------------------------------------

    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.55)",
      justifyContent: "center",
      padding: 14,
    },

    detailsModal: {
      backgroundColor: colors.background,
      borderRadius: 18,
      maxHeight: "92%",
      overflow: "hidden",
    },

    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 18,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    modalTitle: {
      fontSize: 19,
      fontWeight: "bold",
      color: colors.text,
    },

    modalSubtitle: {
      fontSize: 12,
      color: colors.secondaryText,
      marginTop: 4,
    },

    closeButton: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.card,
      justifyContent: "center",
      alignItems: "center",
    },

    modalContent: {
      padding: 17,
      paddingBottom: 25,
    },

    sectionTitle: {
      fontSize: 15,
      fontWeight: "bold",
      color: colors.text,
      marginTop: 12,
      marginBottom: 10,
    },

    detailCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
      marginBottom: 12,
    },

    detailLabel: {
      fontSize: 11,
      color: colors.secondaryText,
      marginTop: 10,
      marginBottom: 5,
      fontWeight: "600",
    },

    detailValue: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 21,
    },

    detailBadgeRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginBottom: 5,
    },

    // ----------------------------------------------
    // STATUS HISTORY
    // ----------------------------------------------

    emptyHistory: {
      backgroundColor: colors.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 22,
      alignItems: "center",
    },

    historyCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 13,
      marginBottom: 10,
    },

    historyTopRow: {
      flexDirection: "row",
      alignItems: "center",
    },

    historyIcon: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: colors.primary + "20",
      justifyContent: "center",
      alignItems: "center",
      marginRight: 10,
    },

    historyMain: {
      flex: 1,
    },

    historyStatus: {
      fontSize: 13,
      fontWeight: "bold",
      color: colors.text,
    },

    historyDate: {
      fontSize: 11,
      color: colors.secondaryText,
      marginTop: 4,
    },

    historyUser: {
      fontSize: 11,
      color: colors.secondaryText,
      marginTop: 10,
    },

    historyComment: {
      fontSize: 12,
      color: colors.text,
      marginTop: 7,
      lineHeight: 19,
    },

    // ----------------------------------------------
    // ADMIN RESPONSE HISTORY
    // ----------------------------------------------

    responseCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
      marginBottom: 10,
    },

    responseHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
    },

    responseIcon: {
      width: 36,
      height: 36,
      borderRadius: 11,
      backgroundColor: colors.primary + "20",
      alignItems: "center",
      justifyContent: "center",
      marginRight: 10,
    },

    responseHeaderInfo: {
      flex: 1,
    },

    responseAdminName: {
      fontSize: 13,
      fontWeight: "bold",
      color: colors.text,
    },

    responseDate: {
      fontSize: 11,
      color: colors.secondaryText,
      marginTop: 4,
    },

    responseMessage: {
      fontSize: 13,
      lineHeight: 21,
      color: colors.text,
    },

    // ----------------------------------------------
    // ADMIN RESPONSE FORM
    // ----------------------------------------------

    responseForm: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 13,
      padding: 14,
      marginBottom: 15,
    },

    responseFormDescription: {
      fontSize: 12,
      color: colors.secondaryText,
      lineHeight: 19,
      marginBottom: 12,
    },

    responseInput: {
      minHeight: 125,
      maxHeight: 220,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      padding: 12,
      fontSize: 13,
      color: colors.text,
      backgroundColor: colors.background,
      lineHeight: 20,
    },

    characterCount: {
      textAlign: "right",
      fontSize: 10,
      color: colors.secondaryText,
      marginTop: 7,
    },

    responseErrorBox: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#DC262610",
      padding: 10,
      borderRadius: 8,
      marginTop: 10,
      gap: 7,
    },

    responseErrorText: {
      flex: 1,
      color: "#DC2626",
      fontSize: 12,
    },

    responseSuccessBox: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#16A34A15",
      padding: 10,
      borderRadius: 8,
      marginTop: 10,
      gap: 7,
    },

    responseSuccessText: {
      flex: 1,
      color: "#16A34A",
      fontSize: 12,
    },

    sendResponseButton: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.primary,
      paddingVertical: 14,
      borderRadius: 10,
      marginTop: 14,
      gap: 9,
    },

    disabledButton: {
      opacity: 0.6,
    },

    sendResponseButtonText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "bold",
    },

    // ----------------------------------------------
    // MODAL CLOSE
    // ----------------------------------------------

    modalCloseButton: {
      backgroundColor: colors.primary,
      padding: 14,
      alignItems: "center",
      margin: 14,
      borderRadius: 11,
    },

    modalCloseButtonText: {
      color: "#FFFFFF",
      fontWeight: "bold",
      fontSize: 14,
    },
  });

export default ServiceRequestManagementScreen;
