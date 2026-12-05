
import React, { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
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
  ServiceCategory,
} from "../../api/studentDashboardApi";

import { RootState } from "../../store/store";
import { COLORS } from "../../theme/colors";
import { SPACING } from "../../theme/spacing";

type Priority = "low" | "normal" | "high";

const CreateServiceRequestScreen: React.FC = () => {
  const navigation = useNavigation<any>();

  const accessToken = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [selectedCategory, setSelectedCategory] =
    useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [priority, setPriority] = useState<Priority>("normal");

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Load active service categories.
  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      setLoadingCategories(true);
      setError("");

      try {
        if (!accessToken) {
          throw new Error("Please log in again.");
        }

        const result =
          await studentDashboardApi.getServiceCategories(accessToken);

        if (!isMounted) return;

        setCategories(result);

        if (result.length > 0) {
          setSelectedCategory(result[0].category_id);
        } else {
          setSelectedCategory(null);
        }
      } catch (err: any) {
        console.error(
          "Load service categories error:",
          err?.response?.data || err?.message
        );

        if (isMounted) {
          setError(
            err?.response?.data?.message ||
              (err?.code === "ERR_NETWORK"
                ? "Cannot connect to the server. Please check your connection."
                : err?.message || "Unable to load service categories.")
          );
        }
      } finally {
        if (isMounted) {
          setLoadingCategories(false);
        }
      }
    };

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, [accessToken]);

  // Submit a new service request.
  const handleSubmit = async () => {
    setError("");

    if (!accessToken) {
      Alert.alert(
        "Session expired",
        "Please log in again to submit your request."
      );
      return;
    }

    if (!selectedCategory) {
      setError("Please select a service category.");
      return;
    }

    if (!title.trim()) {
      setError("Please enter a request title.");
      return;
    }

    if (title.trim().length > 200) {
      setError("Title must not exceed 200 characters.");
      return;
    }

    if (!description.trim()) {
      setError("Please describe the problem.");
      return;
    }

    try {
      setSubmitting(true);

      await studentDashboardApi.createServiceRequest(accessToken, {
        category_id: selectedCategory,
        title: title.trim(),
        description: description.trim(),
        priority,
        location_description: location.trim(),
      });

      Alert.alert(
        "Request submitted successfully",
        "Your service request has been saved. The university administration can now review it.",
        [
          {
            text: "View My Requests",
            onPress: () => {
              navigation.replace("MyServiceRequests");
            },
          },
        ]
      );
    } catch (err: any) {
      console.error(
        "Submit service request error:",
        err?.response?.data || err?.message
      );

      const validationErrors = err?.response?.data?.errors;

      const message = Array.isArray(validationErrors)
        ? validationErrors.join("\n")
        : err?.response?.data?.message ||
          (err?.code === "ERR_NETWORK"
            ? "Cannot connect to the server. Please check your connection and try again."
            : err?.message || "Unable to submit your service request.");

      setError(message);

      Alert.alert("Submission Failed", message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* Introduction */}
      <View style={styles.introCard}>
        <View style={styles.introIcon}>
          <Ionicons
            name="construct-outline"
            size={30}
            color="#FFFFFF"
          />
        </View>

        <View style={styles.introTextContainer}>
          <Text style={styles.introTitle}>
            Submit a Service Request
          </Text>

          <Text style={styles.introDescription}>
            Report a campus problem so the responsible team
            can review it and take action.
          </Text>
        </View>
      </View>

      {/* Category */}
      <Text style={styles.label}>Service Category *</Text>

      {loadingCategories ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={COLORS.primary} />
          <Text style={styles.loadingText}>
            Loading categories...
          </Text>
        </View>
      ) : categories.length === 0 ? (
        <View style={styles.emptyCategory}>
          <Ionicons
            name="information-circle-outline"
            size={20}
            color={COLORS.textSecondary}
          />
          <Text style={styles.emptyCategoryText}>
            No active categories are available. Please try again later.
          </Text>
        </View>
      ) : (
        <View style={styles.categoryContainer}>
          {categories.map((category) => {
            const selected =
              selectedCategory === category.category_id;

            return (
              <TouchableOpacity
                key={category.category_id}
                style={[
                  styles.categoryButton,
                  selected && styles.selectedCategory,
                ]}
                onPress={() =>
                  setSelectedCategory(category.category_id)
                }
                disabled={submitting}
              >
                <Ionicons
                  name={
                    selected
                      ? "radio-button-on"
                      : "radio-button-off"
                  }
                  size={19}
                  color={
                    selected
                      ? COLORS.primary
                      : COLORS.textSecondary
                  }
                />

                <Text
                  style={[
                    styles.categoryText,
                    selected && styles.selectedCategoryText,
                  ]}
                >
                  {category.category_name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Title */}
      <Text style={styles.label}>Request Title *</Text>

      <TextInput
        style={styles.input}
        placeholder="Example: Broken classroom door"
        placeholderTextColor={COLORS.textSecondary}
        value={title}
        onChangeText={setTitle}
        maxLength={200}
        editable={!submitting}
      />

      <Text style={styles.helperText}>
        {title.length}/200 characters
      </Text>

      {/* Description */}
      <Text style={styles.label}>Problem Description *</Text>

      <TextInput
        style={[styles.input, styles.descriptionInput]}
        placeholder="Explain the problem in detail..."
        placeholderTextColor={COLORS.textSecondary}
        value={description}
        onChangeText={setDescription}
        multiline
        textAlignVertical="top"
        editable={!submitting}
      />

      {/* Location */}
      <Text style={styles.label}>Campus Location</Text>

      <View style={styles.locationContainer}>
        <Ionicons
          name="location-outline"
          size={20}
          color={COLORS.textSecondary}
        />

        <TextInput
          style={styles.locationInput}
          placeholder="Example: Building B, Room 101"
          placeholderTextColor={COLORS.textSecondary}
          value={location}
          onChangeText={setLocation}
          editable={!submitting}
        />
      </View>

      {/* Priority */}
      <Text style={styles.label}>Priority *</Text>

      <View style={styles.priorityContainer}>
        {(["low", "normal", "high"] as Priority[]).map((item) => {
          const selected = priority === item;

          return (
            <TouchableOpacity
              key={item}
              onPress={() => setPriority(item)}
              disabled={submitting}
              style={[
                styles.priorityButton,
                selected && styles.selectedPriority,
              ]}
            >
              <Text
                style={[
                  styles.priorityText,
                  selected && styles.selectedPriorityText,
                ]}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Image upload notice */}
      <View style={styles.notice}>
        <Ionicons
          name="images-outline"
          size={22}
          color={COLORS.primary}
        />

        <Text style={styles.noticeText}>
          Photo attachments will be available in a later implementation step.
        </Text>
      </View>

      {/* Error message */}
      {error ? (
        <View style={styles.errorBox}>
          <Ionicons
            name="alert-circle-outline"
            size={20}
            color="#DC2626"
          />

          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {/* Submit */}
      <TouchableOpacity
        style={[
          styles.submitButton,
          (submitting ||
            loadingCategories ||
            categories.length === 0) &&
            styles.disabledButton,
        ]}
        onPress={handleSubmit}
        disabled={
          submitting ||
          loadingCategories ||
          categories.length === 0
        }
      >
        {submitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <>
            <Ionicons
              name="send-outline"
              size={19}
              color="#FFFFFF"
            />

            <Text style={styles.submitText}>
              Submit Request
            </Text>
          </>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

export default CreateServiceRequestScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl * 2,
  },

  introCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 15,
    padding: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.lg,
  },

  introIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },

  introTextContainer: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  introTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },

  introDescription: {
    color: "#FFFFFF",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },

  label: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 9,
    marginTop: SPACING.md,
  },

  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 13,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
    fontSize: 14,
  },

  descriptionInput: {
    minHeight: 125,
  },

  helperText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    textAlign: "right",
    marginTop: 5,
  },

  categoryContainer: {
    gap: 9,
  },

  categoryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 13,
    backgroundColor: COLORS.surface,
  },

  selectedCategory: {
    borderColor: COLORS.primary,
    backgroundColor: `${COLORS.primary}12`,
  },

  categoryText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: "500",
  },

  selectedCategoryText: {
    color: COLORS.primary,
    fontWeight: "700",
  },

  loadingBox: {
    padding: 18,
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 10,
  },

  loadingText: {
    color: COLORS.textSecondary,
    marginTop: 8,
    fontSize: 12,
  },

  emptyCategory: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 15,
    backgroundColor: COLORS.surface,
    borderRadius: 10,
  },

  emptyCategoryText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 13,
  },

  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 11,
    paddingHorizontal: 12,
    backgroundColor: COLORS.surface,
  },

  locationInput: {
    flex: 1,
    paddingVertical: 13,
    paddingHorizontal: 9,
    color: COLORS.textPrimary,
    fontSize: 14,
  },

  priorityContainer: {
    flexDirection: "row",
    gap: 9,
  },

  priorityButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },

  selectedPriority: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  priorityText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: "600",
  },

  selectedPriorityText: {
    color: "#FFFFFF",
  },

  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 13,
    borderRadius: 10,
    backgroundColor: `${COLORS.primary}12`,
    marginTop: SPACING.lg,
  },

  noticeText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 19,
  },

  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FEE2E2",
    borderRadius: 10,
    padding: 12,
    marginTop: SPACING.md,
  },

  errorText: {
    flex: 1,
    color: "#B91C1C",
    fontSize: 12,
    lineHeight: 18,
  },

  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 11,
    minHeight: 51,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: SPACING.lg,
  },

  disabledButton: {
    opacity: 0.55,
  },

  submitText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
