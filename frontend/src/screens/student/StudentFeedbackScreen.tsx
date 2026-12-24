
import React, { useCallback, useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useSelector } from "react-redux";

import { RootState } from "../../store/store";

import studentDashboardApi, {
  Feedback,
  FeedbackType,
} from "../../api/studentDashboardApi";

const feedbackTypes: FeedbackType[] = [
  "general",
  "suggestion",
  "complaint",
  "other",
];

const StudentFeedbackScreen = () => {
  const accessToken = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [feedbackType, setFeedbackType] =
    useState<FeedbackType>("general");

  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fetchMyFeedback = useCallback(async () => {
    if (!accessToken) {
      setError("Please log in again to view your feedback.");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      setError("");

      const data = await studentDashboardApi.getMyFeedback(
        accessToken
      );

      setFeedbackList(data);
    } catch (err: any) {
      console.error("Fetch student feedback error:", err);

      setError(
        err?.response?.data?.message ||
          "Unable to load your feedback. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [accessToken]);

  useEffect(() => {
    fetchMyFeedback();
  }, [fetchMyFeedback]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchMyFeedback();
  };

  const handleSubmitFeedback = async () => {
    if (!subject.trim()) {
      Alert.alert("Required", "Please enter a feedback subject.");
      return;
    }

    if (!message.trim()) {
      Alert.alert("Required", "Please enter your feedback message.");
      return;
    }

    if (!accessToken) {
      Alert.alert("Authentication", "Please log in again.");
      return;
    }

    try {
      setSubmitting(true);

      await studentDashboardApi.createFeedback(accessToken, {
        subject: subject.trim(),
        message: message.trim(),
        feedback_type: feedbackType,
      });

      setSubject("");
      setMessage("");
      setFeedbackType("general");

      Alert.alert(
        "Success",
        "Your feedback has been submitted successfully."
      );

      await fetchMyFeedback();
    } catch (err: any) {
      console.error("Submit feedback error:", err);

      Alert.alert(
        "Submission Failed",
        err?.response?.data?.message ||
          "Unable to submit feedback. Please try again."
      );
    } finally {
      setSubmitting(false);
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

  const formatStatus = (status: string) => {
    return status.replace(/_/g, " ").replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
  };

  const formatDate = (date: string) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString();
  };

  const renderFeedbackCard = (item: Feedback) => (
    <View key={item.feedback_id} style={styles.feedbackCard}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Text style={styles.feedbackSubject}>{item.subject}</Text>

          <Text style={styles.feedbackType}>
            {formatStatus(item.feedback_type)}
          </Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) },
          ]}
        >
          <Text style={styles.statusText}>
            {formatStatus(item.status)}
          </Text>
        </View>
      </View>

      <Text style={styles.feedbackMessage}>{item.message}</Text>

      <View style={styles.dateContainer}>
        <Ionicons name="calendar-outline" size={15} color="#64748B" />
        <Text style={styles.dateText}>
          {formatDate(item.created_at)}
        </Text>
      </View>

      {item.admin_response ? (
        <View style={styles.responseContainer}>
          <View style={styles.responseHeader}>
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={18}
              color="#15803D"
            />
            <Text style={styles.responseTitle}>
              Admin Response
            </Text>
          </View>

          <Text style={styles.responseMessage}>
            {item.admin_response}
          </Text>

          {item.responded_at ? (
            <Text style={styles.responseDate}>
              Responded: {formatDate(item.responded_at)}
            </Text>
          ) : null}
        </View>
      ) : (
        <Text style={styles.waitingText}>
          {item.status === "closed"
            ? "This feedback has been closed."
            : "Waiting for an Admin response."}
        </Text>
      )}
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Student Feedback</Text>
        <Text style={styles.subtitle}>
          Share your suggestions, complaints, and ideas with the
          university administration.
        </Text>
      </View>

      {/* SUBMIT FEEDBACK FORM */}
      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>Submit Feedback</Text>

        <Text style={styles.label}>Subject</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter feedback subject"
          placeholderTextColor="#94A3B8"
          value={subject}
          onChangeText={setSubject}
          maxLength={150}
        />

        <Text style={styles.label}>Feedback Type</Text>

        <View style={styles.typeContainer}>
          {feedbackTypes.map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.typeButton,
                feedbackType === type && styles.selectedTypeButton,
              ]}
              onPress={() => setFeedbackType(type)}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  feedbackType === type &&
                    styles.selectedTypeButtonText,
                ]}
              >
                {formatStatus(type)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Message</Text>

        <TextInput
          style={[styles.input, styles.messageInput]}
          placeholder="Write your feedback here..."
          placeholderTextColor="#94A3B8"
          multiline
          textAlignVertical="top"
          value={message}
          onChangeText={setMessage}
          maxLength={3000}
        />

        <TouchableOpacity
          style={[
            styles.submitButton,
            submitting && styles.disabledButton,
          ]}
          onPress={handleSubmitFeedback}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons
                name="send-outline"
                size={18}
                color="#FFFFFF"
              />
              <Text style={styles.submitButtonText}>
                Submit Feedback
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* MY FEEDBACK LIST */}
      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>My Feedback</Text>

        <TouchableOpacity
          onPress={handleRefresh}
          disabled={refreshing}
        >
          <Ionicons
            name="refresh-outline"
            size={23}
            color="#2563EB"
          />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.emptyText}>
            Loading your feedback...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.emptyCard}>
          <Ionicons
            name="alert-circle-outline"
            size={38}
            color="#DC2626"
          />

          <Text style={styles.errorText}>{error}</Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={fetchMyFeedback}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : feedbackList.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons
            name="chatbox-ellipses-outline"
            size={42}
            color="#94A3B8"
          />

          <Text style={styles.emptyTitle}>
            No Feedback Yet
          </Text>

          <Text style={styles.emptyText}>
            You have not submitted any feedback yet.
            Use the form above to share your thoughts.
          </Text>
        </View>
      ) : (
        <View>
          {feedbackList.map(renderFeedbackCard)}
        </View>
      )}
    </ScrollView>
  );
};

export default StudentFeedbackScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  contentContainer: {
    padding: 16,
    paddingBottom: 35,
  },

  header: {
    marginBottom: 20,
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0F172A",
  },

  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 7,
    lineHeight: 21,
  },

  formCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 14,
    marginBottom: 25,
    elevation: 2,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#0F172A",
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
    marginTop: 17,
    marginBottom: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 14,
    color: "#0F172A",
    backgroundColor: "#FFFFFF",
  },

  messageInput: {
    minHeight: 115,
  },

  typeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  typeButton: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 20,
  },

  selectedTypeButton: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },

  typeButtonText: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "600",
  },

  selectedTypeButtonText: {
    color: "#FFFFFF",
  },

  submitButton: {
    backgroundColor: "#2563EB",
    padding: 14,
    borderRadius: 9,
    marginTop: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  disabledButton: {
    opacity: 0.6,
  },

  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },

  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  feedbackCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 13,
    marginBottom: 13,
    elevation: 2,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },

  cardTitleContainer: {
    flex: 1,
  },

  feedbackSubject: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0F172A",
  },

  feedbackType: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 5,
  },

  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  feedbackMessage: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 21,
    marginTop: 14,
  },

  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 13,
  },

  dateText: {
    fontSize: 12,
    color: "#64748B",
  },

  responseContainer: {
    backgroundColor: "#F0FDF4",
    borderLeftWidth: 4,
    borderLeftColor: "#16A34A",
    borderRadius: 8,
    padding: 12,
    marginTop: 15,
  },

  responseHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  responseTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#15803D",
  },

  responseMessage: {
    fontSize: 14,
    color: "#334155",
    lineHeight: 21,
    marginTop: 9,
  },

  responseDate: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 9,
  },

  waitingText: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 13,
    fontStyle: "italic",
  },

  centerContainer: {
    alignItems: "center",
    padding: 30,
  },

  emptyCard: {
    backgroundColor: "#FFFFFF",
    padding: 25,
    borderRadius: 13,
    alignItems: "center",
    elevation: 1,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#334155",
    marginTop: 12,
  },

  emptyText: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: 10,
    lineHeight: 20,
  },

  errorText: {
    color: "#DC2626",
    textAlign: "center",
    marginTop: 12,
    lineHeight: 20,
  },

  retryButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 15,
  },

  retryButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
});
