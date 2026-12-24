
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ActivityIndicator,
  FlatList,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";

import studentDashboardApi, {
  ServiceRequest,
  ServiceRequestDetails,
  AdminResponse,
} from "../../api/studentDashboardApi";

import { RootState } from "../../store/store";

import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";

type FilterType =
  | "all"
  | "submitted"
  | "assigned"
  | "accepted"
  | "in_progress"
  | "completed"
  | "rejected"
  | "cancelled";

type FeedbackType = "success" | "error";

const FILTERS: { label: string; value: FilterType }[] = [
  { label: "All", value: "all" },
  { label: "Submitted", value: "submitted" },
  { label: "Assigned", value: "assigned" },
  { label: "Accepted", value: "accepted" },
  { label: "In Progress", value: "in_progress" },
  { label: "Completed", value: "completed" },
  { label: "Rejected", value: "rejected" },
  { label: "Cancelled", value: "cancelled" },
];

const getStatusColor = (status?: string) => {
  switch (status?.toLowerCase()) {
    case "completed":
      return "#16A34A";
    case "submitted":
      return "#2563EB";
    case "assigned":
      return "#7C3AED";
    case "accepted":
      return "#0891B2";
    case "in_progress":
      return "#D97706";
    case "rejected":
    case "cancelled":
      return "#DC2626";
    default:
      return COLORS.textSecondary;
  }
};

const formatStatus = (status?: string | null) => {
  if (!status) return "Unknown";

  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );
};

const formatDate = (date?: string | null) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getErrorMessage = (error: any) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

const MyServiceRequestsScreen: React.FC = () => {
  const navigation = useNavigation<any>();

  const accessToken = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  const [requests, setRequests] = useState<ServiceRequest[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [selectedFilter, setSelectedFilter] =
    useState<FilterType>("all");

  // DELETE MODAL STATE
  const [selectedRequest, setSelectedRequest] =
    useState<ServiceRequest | null>(null);

  const [deleting, setDeleting] = useState(false);

  // ADMIN RESPONSE DETAILS STATE
  const [detailsVisible, setDetailsVisible] = useState(false);

  const [detailsLoading, setDetailsLoading] = useState(false);

  const [detailsError, setDetailsError] = useState("");

  const [requestDetails, setRequestDetails] =
    useState<ServiceRequestDetails | null>(null);

  const [detailsRequestTitle, setDetailsRequestTitle] =
    useState("");

  const [detailsRequestId, setDetailsRequestId] =
    useState<number | null>(null);

  const [feedback, setFeedback] = useState<{
    type: FeedbackType;
    message: string;
  } | null>(null);

  // FETCH REQUESTS
  const fetchRequests = useCallback(async () => {
    try {
      setError("");

      if (!accessToken) {
        throw new Error(
          "Your session has expired. Please log in again."
        );
      }

      const response =
        await studentDashboardApi.getMyServiceRequests(
          accessToken
        );

      setRequests(Array.isArray(response) ? response : []);
    } catch (err: any) {
      setError(getErrorMessage(err));
    }
  }, [accessToken]);

  // INITIAL LOADING
  useEffect(() => {
    const loadRequests = async () => {
      setLoading(true);
      await fetchRequests();
      setLoading(false);
    };

    loadRequests();
  }, [fetchRequests]);

  // REFRESH
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchRequests();
    setRefreshing(false);
  };

  // FEEDBACK
  const showFeedback = (
    type: FeedbackType,
    message: string
  ) => {
    setFeedback({ type, message });
  };

  // OPEN ADMIN RESPONSE DETAILS
  const openRequestDetails = async (request: ServiceRequest) => {
    if (!accessToken) {
      showFeedback(
        "error",
        "Your session has expired. Please log in again."
      );
      return;
    }

    setDetailsRequestTitle(request.title);
    setDetailsRequestId(request.request_id);
    setRequestDetails(null);
    setDetailsError("");
    setDetailsVisible(true);
    setDetailsLoading(true);

    try {
      const response =
        await studentDashboardApi.getServiceRequestDetails(
          accessToken,
          request.request_id
        );

      setRequestDetails(response);
    } catch (err: any) {
      setDetailsError(getErrorMessage(err));
    } finally {
      setDetailsLoading(false);
    }
  };

  // CLOSE DETAILS MODAL
  const closeDetailsModal = () => {
    if (detailsLoading) return;

    setDetailsVisible(false);
    setRequestDetails(null);
    setDetailsError("");
    setDetailsRequestId(null);
  };

  // RETRY LOADING DETAILS
  const retryLoadDetails = async () => {
    if (!accessToken || detailsRequestId === null) return;

    setDetailsLoading(true);
    setDetailsError("");

    try {
      const response =
        await studentDashboardApi.getServiceRequestDetails(
          accessToken,
          detailsRequestId
        );

      setRequestDetails(response);
    } catch (err: any) {
      setDetailsError(getErrorMessage(err));
    } finally {
      setDetailsLoading(false);
    }
  };

  // OPEN DELETE MODAL
  const openDeleteModal = (request: ServiceRequest) => {
    setFeedback(null);
    setSelectedRequest(request);
  };

  // CLOSE DELETE MODAL
  const closeDeleteModal = () => {
    if (deleting) return;
    setSelectedRequest(null);
  };

  // PERMANENT DELETE
  const handleDeleteRequest = async () => {
    if (!selectedRequest || deleting) return;

    if (!accessToken) {
      setSelectedRequest(null);

      showFeedback(
        "error",
        "Your session has expired. Please log in again."
      );

      return;
    }

    const requestId = selectedRequest.request_id;

    try {
      setDeleting(true);

      const response =
        await studentDashboardApi.deleteServiceRequest(
          accessToken,
          requestId
        );

      if (response?.success === false) {
        throw new Error(
          response.message ||
            "The request could not be deleted."
        );
      }

      setRequests((previousRequests) =>
        previousRequests.filter(
          (request) => request.request_id !== requestId
        )
      );

      setSelectedRequest(null);

      showFeedback(
        "success",
        response?.message ||
          `Service request #${requestId} was permanently deleted successfully.`
      );
    } catch (err: any) {
      setSelectedRequest(null);

      showFeedback("error", getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  // SEARCH AND FILTER
  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesFilter =
        selectedFilter === "all" ||
        request.status?.toLowerCase() === selectedFilter;

      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        request.title?.toLowerCase().includes(searchText) ||
        request.description?.toLowerCase().includes(searchText) ||
        request.category_name?.toLowerCase().includes(searchText) ||
        request.location_description
          ?.toLowerCase()
          .includes(searchText) ||
        String(request.request_id).includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [requests, selectedFilter, search]);

  // ADMIN RESPONSE CARD
  const renderAdminResponse = (item: AdminResponse) => {
    return (
      <View
        key={item.response_id}
        style={styles.responseCard}
      >
        <View style={styles.responseHeader}>
          <View style={styles.adminIcon}>
            <Ionicons
              name="shield-checkmark"
              size={20}
              color="#15803D"
            />
          </View>

          <View style={styles.responseAdminInfo}>
            <Text style={styles.responseAdminName}>
              {item.admin_name || "University Administration"}
            </Text>

            <Text style={styles.responseDate}>
              {formatDate(item.created_at)}
            </Text>
          </View>
        </View>

        <Text style={styles.responseMessage}>
          {item.response_message}
        </Text>
      </View>
    );
  };

  // REQUEST CARD
  const renderRequest = ({
    item,
  }: {
    item: ServiceRequest;
  }) => {
    const statusColor = getStatusColor(item.status);

    return (
      <View style={styles.requestCard}>
        {/* CARD HEADER */}
        <View style={styles.cardTop}>
          <View style={styles.requestIcon}>
            <Ionicons
              name="construct-outline"
              size={25}
              color={COLORS.primary}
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

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: `${statusColor}15` },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                { backgroundColor: statusColor },
              ]}
            />

            <Text
              style={[
                styles.statusText,
                { color: statusColor },
              ]}
            >
              {formatStatus(item.status)}
            </Text>
          </View>
        </View>

        {/* DESCRIPTION */}
        <Text style={styles.description}>
          {item.description || "No description provided."}
        </Text>

        <View style={styles.divider} />

        {/* CATEGORY */}
        <View style={styles.infoRow}>
          <Ionicons
            name="grid-outline"
            size={17}
            color={COLORS.textSecondary}
          />

          <Text style={styles.infoText}>
            {item.category_name || "Uncategorized"}
          </Text>
        </View>

        {/* LOCATION */}
        <View style={styles.infoRow}>
          <Ionicons
            name="location-outline"
            size={17}
            color={COLORS.textSecondary}
          />

          <Text style={styles.infoText}>
            {item.location_description ||
              "Location not provided"}
          </Text>
        </View>

        {/* SUBMITTED DATE */}
        <View style={styles.infoRow}>
          <Ionicons
            name="calendar-outline"
            size={17}
            color={COLORS.textSecondary}
          />

          <Text style={styles.infoText}>
            Submitted: {formatDate(item.submitted_at)}
          </Text>
        </View>

        {/* FOOTER */}
        <View style={styles.cardFooter}>
          <View style={styles.priorityContainer}>
            <Ionicons
              name="flag-outline"
              size={15}
              color={COLORS.textSecondary}
            />

            <Text style={styles.priorityText}>
              {formatStatus(item.priority)}
            </Text>
          </View>

          <Text style={styles.updatedText}>
            Updated: {formatDate(item.updated_at)}
          </Text>
        </View>

        {/* VIEW ADMIN RESPONSE BUTTON */}
        <TouchableOpacity
          style={styles.detailsButton}
          onPress={() => openRequestDetails(item)}
          activeOpacity={0.75}
        >
          <Ionicons
            name="chatbox-ellipses-outline"
            size={18}
            color={COLORS.primary}
          />

          <Text style={styles.detailsButtonText}>
            View Admin Response
          </Text>

          <Ionicons
            name="chevron-forward"
            size={17}
            color={COLORS.primary}
          />
        </TouchableOpacity>

        {/* DELETE BUTTON */}
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => openDeleteModal(item)}
          activeOpacity={0.75}
        >
          <Ionicons
            name="trash-outline"
            size={18}
            color="#DC2626"
          />

          <Text style={styles.deleteButtonText}>
            Delete Request
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  // EMPTY LIST
  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons
          name="document-text-outline"
          size={38}
          color={COLORS.primary}
        />
      </View>

      <Text style={styles.emptyTitle}>
        No Service Requests Found
      </Text>

      <Text style={styles.emptyDescription}>
        {search || selectedFilter !== "all"
          ? "Try changing your search or selected filter."
          : "You have not submitted any service requests yet."}
      </Text>

      {!search && selectedFilter === "all" && (
        <TouchableOpacity
          style={styles.emptyCreateButton}
          onPress={() =>
            navigation.navigate("CreateServiceRequest")
          }
        >
          <Text style={styles.emptyCreateButtonText}>
            Create Your First Request
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  // LOADING SCREEN
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />

        <Text style={styles.loadingText}>
          Loading your service requests...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={error ? [] : filteredRequests}
        keyExtractor={(item) => String(item.request_id)}
        renderItem={renderRequest}
        showsVerticalScrollIndicator={true}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
          />
        }
        ListHeaderComponent={
          <View>
            {/* SUMMARY CARD */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryContent}>
                <Text style={styles.summaryLabel}>
                  Total Service Requests
                </Text>

                <Text style={styles.summaryNumber}>
                  {requests.length}
                </Text>

                <Text style={styles.summaryDescription}>
                  Your submitted service requests
                </Text>
              </View>

              <View style={styles.summaryIcon}>
                <Ionicons
                  name="clipboard-outline"
                  size={36}
                  color="#FFFFFF"
                />
              </View>
            </View>

            {/* CREATE BUTTON */}
            <TouchableOpacity
              style={styles.createButton}
              onPress={() =>
                navigation.navigate("CreateServiceRequest")
              }
              activeOpacity={0.8}
            >
              <Ionicons
                name="add-circle-outline"
                size={22}
                color="#FFFFFF"
              />

              <Text style={styles.createButtonText}>
                Create New Request
              </Text>
            </TouchableOpacity>

            {/* FEEDBACK */}
            {feedback && (
              <View
                style={[
                  styles.feedbackContainer,
                  feedback.type === "success"
                    ? styles.successFeedback
                    : styles.errorFeedback,
                ]}
              >
                <Ionicons
                  name={
                    feedback.type === "success"
                      ? "checkmark-circle"
                      : "alert-circle"
                  }
                  size={23}
                  color={
                    feedback.type === "success"
                      ? "#15803D"
                      : "#DC2626"
                  }
                />

                <Text
                  style={[
                    styles.feedbackText,
                    {
                      color:
                        feedback.type === "success"
                          ? "#166534"
                          : "#991B1B",
                    },
                  ]}
                >
                  {feedback.message}
                </Text>

                <TouchableOpacity
                  onPress={() => setFeedback(null)}
                >
                  <Ionicons
                    name="close"
                    size={20}
                    color={COLORS.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            )}

            {/* SEARCH */}
            <View style={styles.searchContainer}>
              <Ionicons
                name="search-outline"
                size={21}
                color={COLORS.textSecondary}
              />

              <TextInput
                style={styles.searchInput}
                placeholder="Search by title, category or request ID..."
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

            {/* STATUS FILTER */}
            <Text style={styles.sectionTitle}>
              Filter by Status
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterContainer}
            >
              {FILTERS.map((filter) => {
                const active =
                  selectedFilter === filter.value;

                return (
                  <TouchableOpacity
                    key={filter.value}
                    onPress={() =>
                      setSelectedFilter(filter.value)
                    }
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
                      {filter.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* REQUESTS HEADER */}
            <View style={styles.listHeader}>
              <Text style={styles.sectionTitle}>
                My Requests
              </Text>

              <Text style={styles.resultCount}>
                {filteredRequests.length} found
              </Text>
            </View>

            {/* ERROR MESSAGE */}
            {error ? (
              <View style={styles.errorContainer}>
                <Ionicons
                  name="cloud-offline-outline"
                  size={45}
                  color="#DC2626"
                />

                <Text style={styles.errorText}>
                  {error}
                </Text>

                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={async () => {
                    setLoading(true);
                    await fetchRequests();
                    setLoading(false);
                  }}
                >
                  <Text style={styles.retryText}>
                    Try Again
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={error ? undefined : renderEmpty}
      />

      {/* ADMIN RESPONSE DETAILS MODAL */}
      <Modal
        visible={detailsVisible}
        transparent
        animationType="slide"
        onRequestClose={closeDetailsModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.detailsModalCard}>
            {/* MODAL HEADER */}
            <View style={styles.detailsModalHeader}>
              <View style={styles.detailsHeaderIcon}>
                <Ionicons
                  name="chatbubbles-outline"
                  size={25}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.detailsHeaderText}>
                <Text style={styles.detailsModalTitle}>
                  Admin Response
                </Text>

                <Text style={styles.detailsModalSubtitle}>
                  {detailsRequestTitle}
                  {detailsRequestId !== null
                    ? ` • Request #${detailsRequestId}`
                    : ""}
                </Text>
              </View>

              <TouchableOpacity
                onPress={closeDetailsModal}
                disabled={detailsLoading}
                style={styles.closeDetailsButton}
              >
                <Ionicons
                  name="close"
                  size={23}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            {/* LOADING */}
            {detailsLoading ? (
              <View style={styles.detailsLoading}>
                <ActivityIndicator
                  size="large"
                  color={COLORS.primary}
                />

                <Text style={styles.loadingText}>
                  Loading Admin responses...
                </Text>
              </View>
            ) : detailsError ? (
              /* ERROR */
              <View style={styles.detailsEmpty}>
                <Ionicons
                  name="cloud-offline-outline"
                  size={43}
                  color="#DC2626"
                />

                <Text style={styles.detailsEmptyTitle}>
                  Unable to Load Response
                </Text>

                <Text style={styles.detailsEmptyText}>
                  {detailsError}
                </Text>

                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={retryLoadDetails}
                >
                  <Text style={styles.retryText}>
                    Try Again
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.detailsScrollContent}
              >
                {/* REQUEST INFORMATION */}
                <View style={styles.detailsRequestBox}>
                  <Text style={styles.detailsSectionTitle}>
                    Your Request
                  </Text>

                  <Text style={styles.detailsRequestName}>
                    {requestDetails?.request?.title ||
                      detailsRequestTitle}
                  </Text>

                  <Text style={styles.detailsRequestDescription}>
                    {requestDetails?.request?.description ||
                      "No description available."}
                  </Text>
                </View>

                {/* ADMIN RESPONSES */}
                <View style={styles.responseSectionHeader}>
                  <Text style={styles.detailsSectionTitle}>
                    Responses from Administration
                  </Text>

                  <View style={styles.responseCountBadge}>
                    <Text style={styles.responseCountText}>
                      {requestDetails?.responses?.length || 0}
                    </Text>
                  </View>
                </View>

                {requestDetails?.responses &&
                requestDetails.responses.length > 0 ? (
                  requestDetails.responses.map(
                    (response) =>
                      renderAdminResponse(response)
                  )
                ) : (
                  <View style={styles.detailsEmpty}>
                    <View style={styles.noResponseIcon}>
                      <Ionicons
                        name="mail-open-outline"
                        size={35}
                        color={COLORS.textSecondary}
                      />
                    </View>

                    <Text style={styles.detailsEmptyTitle}>
                      No Admin Response Yet
                    </Text>

                    <Text style={styles.detailsEmptyText}>
                      The administration has not sent a response
                      to this request yet. Please check again later.
                    </Text>
                  </View>
                )}

                <View style={styles.responseNotice}>
                  <Ionicons
                    name="information-circle-outline"
                    size={19}
                    color={COLORS.primary}
                  />

                  <Text style={styles.responseNoticeText}>
                    New responses from the administration will
                    appear here when they are available.
                  </Text>
                </View>
              </ScrollView>
            )}

            {/* CLOSE BUTTON */}
            <TouchableOpacity
              style={styles.detailsCloseButton}
              onPress={closeDetailsModal}
              disabled={detailsLoading}
            >
              <Text style={styles.detailsCloseButtonText}>
                Close
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        visible={selectedRequest !== null}
        transparent
        animationType="fade"
        onRequestClose={closeDeleteModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIcon}>
              <Ionicons
                name="trash-outline"
                size={30}
                color="#DC2626"
              />
            </View>

            <Text style={styles.modalTitle}>
              Delete Service Request?
            </Text>

            <Text style={styles.modalDescription}>
              Are you sure you want to permanently delete
              this service request?
            </Text>

            {selectedRequest && (
              <View style={styles.modalRequestInfo}>
                <Text style={styles.modalRequestTitle}>
                  {selectedRequest.title}
                </Text>

                <Text style={styles.modalRequestId}>
                  Request #{selectedRequest.request_id}
                </Text>
              </View>
            )}

            <Text style={styles.modalWarning}>
              This action cannot be undone.
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={closeDeleteModal}
                disabled={deleting}
              >
                <Text style={styles.cancelButtonText}>
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.confirmDeleteButton,
                  deleting && styles.disabledButton,
                ]}
                onPress={handleDeleteRequest}
                disabled={deleting}
              >
                {deleting ? (
                  <ActivityIndicator
                    size="small"
                    color="#FFFFFF"
                  />
                ) : (
                  <Ionicons
                    name="trash-outline"
                    size={17}
                    color="#FFFFFF"
                  />
                )}

                <Text style={styles.confirmDeleteText}>
                  {deleting
                    ? "Deleting..."
                    : "Delete Permanently"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default MyServiceRequestsScreen;

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },

  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },

  loadingText: {
    marginTop: SPACING.md,
    color: COLORS.textSecondary,
    fontSize: 14,
  },

  // SUMMARY
  summaryCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    padding: SPACING.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.md,
  },

  summaryContent: {
    flex: 1,
  },

  summaryLabel: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  summaryNumber: {
    color: "#FFFFFF",
    fontSize: 36,
    fontWeight: "800",
    marginTop: 5,
  },

  summaryDescription: {
    color: "#FFFFFF",
    fontSize: 12,
    marginTop: 4,
  },

  summaryIcon: {
    backgroundColor: "rgba(255,255,255,0.18)",
    width: 65,
    height: 65,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },

  // CREATE BUTTON
  createButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginBottom: SPACING.md,
  },

  createButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },

  // FEEDBACK
  feedbackContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 13,
    borderRadius: 11,
    borderWidth: 1,
    gap: 10,
    marginBottom: SPACING.md,
  },

  successFeedback: {
    backgroundColor: "#F0FDF4",
    borderColor: "#BBF7D0",
  },

  errorFeedback: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
  },

  feedbackText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 19,
  },

  // SEARCH
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: SPACING.md,
    height: 50,
    marginBottom: SPACING.md,
  },

  searchInput: {
    flex: 1,
    marginLeft: SPACING.sm,
    color: COLORS.textPrimary,
    fontSize: 14,
    outlineStyle: "none" as any,
  },

  // FILTERS
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  filterContainer: {
    paddingVertical: SPACING.md,
    gap: 8,
  },

  filterButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: COLORS.surface,
  },

  activeFilterButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  filterText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },

  activeFilterText: {
    color: "#FFFFFF",
  },

  // LIST HEADER
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },

  resultCount: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  listContent: {
    paddingBottom: 45,
    flexGrow: 1,
  },

  // REQUEST CARD
  requestCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },

  cardTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  requestIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#2563EB15",
    justifyContent: "center",
    alignItems: "center",
  },

  cardTitleContainer: {
    flex: 1,
    marginLeft: SPACING.sm,
  },

  requestTitle: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: "700",
  },

  requestId: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 7,
    marginLeft: 5,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },

  statusText: {
    fontSize: 11,
    fontWeight: "700",
  },

  description: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 21,
    marginTop: SPACING.md,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 11,
    gap: 9,
  },

  infoText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 12,
  },

  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.sm,
    marginTop: SPACING.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },

  priorityContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  priorityText: {
    color: COLORS.textPrimary,
    fontSize: 11,
    fontWeight: "600",
  },

  updatedText: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },

  // VIEW DETAILS BUTTON
  detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: "#2563EB10",
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: SPACING.md,
  },

  detailsButtonText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "700",
    flex: 1,
  },

  // DELETE BUTTON
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#FECACA",
    backgroundColor: "#FEF2F2",
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: SPACING.sm,
  },

  deleteButtonText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "700",
  },

  // EMPTY STATE
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.xl,
  },

  emptyIcon: {
    width: 75,
    height: 75,
    borderRadius: 25,
    backgroundColor: "#2563EB15",
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: "700",
    marginTop: SPACING.md,
  },

  emptyDescription: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: "center",
    marginTop: SPACING.sm,
    lineHeight: 20,
  },

  emptyCreateButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: SPACING.md,
  },

  emptyCreateButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },

  // ERROR
  errorContainer: {
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.lg,
  },

  errorText: {
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: SPACING.md,
    lineHeight: 21,
  },

  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 25,
    paddingVertical: 11,
    borderRadius: 9,
    marginTop: SPACING.md,
  },

  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  // MODAL OVERLAY
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.60)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  // ADMIN DETAILS MODAL
  detailsModalCard: {
    width: "100%",
    maxWidth: 500,
    maxHeight: "85%",
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
  },

  detailsModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  detailsHeaderIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#2563EB15",
    justifyContent: "center",
    alignItems: "center",
  },

  detailsHeaderText: {
    flex: 1,
  },

  detailsModalTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  detailsModalSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },

  closeDetailsButton: {
    padding: 5,
  },

  detailsLoading: {
    minHeight: 220,
    alignItems: "center",
    justifyContent: "center",
  },

  detailsScrollContent: {
    paddingBottom: 12,
  },

  detailsRequestBox: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
  },

  detailsSectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "800",
  },

  detailsRequestName: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "700",
    marginTop: 10,
  },

  detailsRequestDescription: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 20,
    marginTop: 7,
  },

  responseSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  responseCountBadge: {
    minWidth: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: "#2563EB15",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 7,
  },

  responseCountText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "800",
  },

  responseCard: {
    backgroundColor: "#F0FDF4",
    borderColor: "#BBF7D0",
    borderWidth: 1,
    borderRadius: 13,
    padding: 14,
    marginBottom: 11,
  },

  responseHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  adminIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#DCFCE7",
    justifyContent: "center",
    alignItems: "center",
  },

  responseAdminInfo: {
    flex: 1,
    marginLeft: 10,
  },

  responseAdminName: {
    color: "#166534",
    fontSize: 13,
    fontWeight: "800",
  },

  responseDate: {
    color: "#15803D",
    fontSize: 11,
    marginTop: 4,
  },

  responseMessage: {
    color: "#14532D",
    fontSize: 13,
    lineHeight: 21,
  },

  detailsEmpty: {
    alignItems: "center",
    justifyContent: "center",
    padding: 22,
  },

  noResponseIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  detailsEmptyTitle: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 13,
  },

  detailsEmptyText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 8,
  },

  responseNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#EFF6FF",
    borderRadius: 10,
    padding: 12,
    gap: 9,
    marginTop: 8,
  },

  responseNoticeText: {
    flex: 1,
    color: "#1E40AF",
    fontSize: 11,
    lineHeight: 18,
  },

  detailsCloseButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 12,
  },

  detailsCloseButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },

  // DELETE MODAL
  modalCard: {
    width: "100%",
    maxWidth: 430,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    elevation: 10,
  },

  modalIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: "#FEE2E2",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },

  modalTitle: {
    color: COLORS.textPrimary,
    fontSize: 19,
    fontWeight: "800",
    textAlign: "center",
  },

  modalDescription: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 10,
  },

  modalRequestInfo: {
    width: "100%",
    backgroundColor: COLORS.background,
    borderRadius: 11,
    padding: 13,
    marginTop: 17,
    alignItems: "center",
  },

  modalRequestTitle: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },

  modalRequestId: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 5,
  },

  modalWarning: {
    color: "#DC2626",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 15,
  },

  modalActions: {
    flexDirection: "row",
    width: "100%",
    gap: 10,
    marginTop: 22,
  },

  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  cancelButtonText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: "700",
  },

  confirmDeleteButton: {
    flex: 1.5,
    backgroundColor: "#DC2626",
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
  },

  confirmDeleteText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  disabledButton: {
    opacity: 0.65,
  },
});
