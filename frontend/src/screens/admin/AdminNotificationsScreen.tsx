
import React, { useCallback, useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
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
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import {
  adminNotificationApi,
  type AdminNotification,
  type NotificationRoleId,
  type NotificationType,
} from "../../api/adminApi";

import type { RoleStackParamList } from "../../types/navigation.types";

type NavigationProp =
  NativeStackNavigationProp<RoleStackParamList>;

type ScreenTab = "myNotifications" | "create";

interface RoleOption {
  label: string;
  value: NotificationRoleId | null;
}

const ROLE_OPTIONS: RoleOption[] = [
  { label: "All Users", value: null },
  { label: "Student", value: 1 },
  { label: "Staff", value: 2 },
  { label: "Admin", value: 3 },
  { label: "Guest", value: 4 },
];

const TYPE_OPTIONS: {
  label: string;
  value: NotificationType;
}[] = [
  { label: "General", value: "general" },
  { label: "Announcement", value: "announcement" },
  { label: "Event", value: "event" },
  { label: "Service Request", value: "service_request" },
  { label: "Feedback", value: "feedback" },
  { label: "Emergency", value: "emergency" },
];

const AdminNotificationsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();

  // Screen state
  const [activeTab, setActiveTab] =
    useState<ScreenTab>("myNotifications");

  // Notification list state
  const [notifications, setNotifications] =
    useState<AdminNotification[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  // Create notification form state
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const [selectedRole, setSelectedRole] =
    useState<NotificationRoleId | null>(1);

  const [selectedType, setSelectedType] =
    useState<NotificationType>("general");

  const [sending, setSending] = useState(false);

  // ======================================
  // LOAD ADMIN NOTIFICATIONS
  // ======================================

  const loadNotifications = useCallback(async () => {
    try {
      const response =
        await adminNotificationApi.getMyNotifications();

      const rows = response.data?.data;

      setNotifications(
        Array.isArray(rows) ? rows : []
      );
    } catch (error: any) {
      console.error(
        "Load admin notifications error:",
        error?.response?.data || error
      );

      Alert.alert(
        "Error",
        error?.response?.data?.message ||
          "Unable to load notifications."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // ======================================
  // REFRESH NOTIFICATIONS
  // ======================================

  const handleRefresh = () => {
    setRefreshing(true);
    loadNotifications();
  };

  // ======================================
  // NOTIFICATION COUNTS
  // ======================================

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length;

  // ======================================
  // MARK ONE NOTIFICATION AS READ
  // ======================================

  const handleMarkAsRead = async (id: number) => {
    try {
      setUpdatingId(id);

      await adminNotificationApi.markAsRead(id);

      setNotifications((previous) =>
        previous.map((item) =>
          item.notification_id === id
            ? {
                ...item,
                is_read: true,
                read_at: new Date().toISOString(),
              }
            : item
        )
      );
    } catch (error: any) {
      Alert.alert(
        "Error",
        error?.response?.data?.message ||
          "Unable to mark notification as read."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ======================================
  // MARK ALL AS READ
  // ======================================

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) {
      return;
    }

    try {
      setMarkingAll(true);

      await adminNotificationApi.markAllAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          is_read: true,
          read_at: item.read_at || new Date().toISOString(),
        }))
      );

      Alert.alert(
        "Success",
        "All notifications marked as read."
      );
    } catch (error: any) {
      Alert.alert(
        "Error",
        error?.response?.data?.message ||
          "Unable to update notifications."
      );
    } finally {
      setMarkingAll(false);
    }
  };

  // ======================================
  // DELETE NOTIFICATION
  // ======================================

  const handleDelete = (id: number) => {
    Alert.alert(
      "Delete Notification",
      "Are you sure you want to delete this notification?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setUpdatingId(id);

              await adminNotificationApi.delete(id);

              setNotifications((previous) =>
                previous.filter(
                  (item) => item.notification_id !== id
                )
              );

              Alert.alert(
                "Success",
                "Notification deleted successfully."
              );
            } catch (error: any) {
              Alert.alert(
                "Error",
                error?.response?.data?.message ||
                  "Unable to delete notification."
              );
            } finally {
              setUpdatingId(null);
            }
          },
        },
      ]
    );
  };

  // ======================================
  // CREATE AND SEND NOTIFICATION
  // ======================================

  const handleSendNotification = async () => {
    if (!title.trim()) {
      Alert.alert(
        "Validation",
        "Please enter a notification title."
      );
      return;
    }

    if (!message.trim()) {
      Alert.alert(
        "Validation",
        "Please enter a notification message."
      );
      return;
    }

    try {
      setSending(true);

      const response =
        await adminNotificationApi.create({
          role_id: selectedRole,
          title: title.trim(),
          message: message.trim(),
          notification_type: selectedType,
        });

      const recipientCount =
        response.data?.recipient_count ?? 0;

      Alert.alert(
        "Notification Sent",
        `Your notification was sent successfully to ${recipientCount} user(s).`
      );

      // Clear the form
      setTitle("");
      setMessage("");
      setSelectedRole(1);
      setSelectedType("general");

      // Return to notification list
      setActiveTab("myNotifications");

      // Reload Admin's own notifications
      await loadNotifications();
    } catch (error: any) {
      console.error(
        "Send notification error:",
        error?.response?.data || error
      );

      Alert.alert(
        "Send Failed",
        error?.response?.data?.message ||
          "Unable to send notification. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  // ======================================
  // FORMAT DATE
  // ======================================

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Unknown date";
    }

    return parsedDate.toLocaleString();
  };

  // ======================================
  // GET NOTIFICATION ICON
  // ======================================

  const getNotificationIcon = (
    type: string
  ): keyof typeof Ionicons.glyphMap => {
    switch (type) {
      case "announcement":
        return "megaphone-outline";

      case "event":
        return "calendar-outline";

      case "service_request":
        return "clipboard-outline";

      case "feedback":
        return "chatbubble-outline";

      case "emergency":
        return "alert-circle-outline";

      default:
        return "notifications-outline";
    }
  };

  // ======================================
  // NOTIFICATION CARD
  // ======================================

  const renderNotification = ({
    item,
  }: {
    item: AdminNotification;
  }) => {
    const isUpdating =
      updatingId === item.notification_id;

    return (
      <View
        style={[
          styles.notificationCard,
          !item.is_read && styles.unreadCard,
        ]}
      >
        <View style={styles.notificationTop}>
          <View style={styles.notificationIcon}>
            <Ionicons
              name={getNotificationIcon(
                item.notification_type
              )}
              size={23}
              color="#2563EB"
            />
          </View>

          <View style={styles.notificationContent}>
            <Text style={styles.notificationTitle}>
              {item.title}
            </Text>

            <Text style={styles.notificationType}>
              {item.notification_type.replace(/_/g, " ")}
            </Text>
          </View>

          {!item.is_read && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>
                New
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.notificationMessage}>
          {item.message}
        </Text>

        <Text style={styles.notificationDate}>
          {formatDate(item.created_at)}
        </Text>

        <View style={styles.notificationActions}>
          {!item.is_read && (
            <TouchableOpacity
              style={styles.readButton}
              disabled={isUpdating}
              onPress={() =>
                handleMarkAsRead(item.notification_id)
              }
            >
              {isUpdating ? (
                <ActivityIndicator
                  size="small"
                  color="#2563EB"
                />
              ) : (
                <>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={17}
                    color="#2563EB"
                  />
                  <Text style={styles.readButtonText}>
                    Mark as read
                  </Text>
                </>
              )}
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.deleteButton}
            disabled={isUpdating}
            onPress={() =>
              handleDelete(item.notification_id)
            }
          >
            <Ionicons
              name="trash-outline"
              size={17}
              color="#DC2626"
            />

            <Text style={styles.deleteButtonText}>
              Delete
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ======================================
  // MY NOTIFICATIONS VIEW
  // ======================================

  const renderMyNotifications = () => {
    if (loading) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator
            size="large"
            color="#2563EB"
          />

          <Text style={styles.loadingText}>
            Loading notifications...
          </Text>
        </View>
      );
    }

    return (
      <FlatList
        data={notifications}
        keyExtractor={(item) =>
          String(item.notification_id)
        }
        renderItem={renderNotification}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={["#2563EB"]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="notifications-off-outline"
              size={65}
              color="#9CA3AF"
            />

            <Text style={styles.emptyTitle}>
              No notifications yet
            </Text>

            <Text style={styles.emptyDescription}>
              Your campus updates and alerts will appear here.
            </Text>
          </View>
        }
      />
    );
  };

  // ======================================
  // CREATE NOTIFICATION VIEW
  // ======================================

  const renderCreateNotification = () => (
    <ScrollView
      style={styles.formScroll}
      contentContainerStyle={styles.formContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.formCard}>
        <View style={styles.formHeading}>
          <View style={styles.formHeadingIcon}>
            <Ionicons
              name="paper-plane-outline"
              size={25}
              color="#2563EB"
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.formTitle}>
              Create Notification
            </Text>

            <Text style={styles.formSubtitle}>
              Send an update to selected campus users.
            </Text>
          </View>
        </View>

        {/* TITLE */}

        <Text style={styles.inputLabel}>
          Notification Title *
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter notification title"
          placeholderTextColor="#9CA3AF"
          value={title}
          onChangeText={setTitle}
          maxLength={255}
        />

        {/* MESSAGE */}

        <Text style={styles.inputLabel}>
          Notification Message *
        </Text>

        <TextInput
          style={[styles.input, styles.messageInput]}
          placeholder="Write your notification message..."
          placeholderTextColor="#9CA3AF"
          value={message}
          onChangeText={setMessage}
          multiline
          textAlignVertical="top"
        />

        {/* RECIPIENT ROLE */}

        <Text style={styles.inputLabel}>
          Select Recipient Role *
        </Text>

        <Text style={styles.helperText}>
          Choose which users should receive this notification.
        </Text>

        <View style={styles.optionGrid}>
          {ROLE_OPTIONS.map((role) => {
            const selected =
              selectedRole === role.value;

            return (
              <TouchableOpacity
                key={role.label}
                style={[
                  styles.roleOption,
                  selected && styles.selectedOption,
                ]}
                onPress={() =>
                  setSelectedRole(role.value)
                }
              >
                <Ionicons
                  name={
                    selected
                      ? "radio-button-on"
                      : "radio-button-off"
                  }
                  size={19}
                  color={selected ? "#2563EB" : "#64748B"}
                />

                <Text
                  style={[
                    styles.roleOptionText,
                    selected && styles.selectedOptionText,
                  ]}
                >
                  {role.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* NOTIFICATION TYPE */}

        <Text style={styles.inputLabel}>
          Notification Type *
        </Text>

        <View style={styles.typeContainer}>
          {TYPE_OPTIONS.map((type) => {
            const selected =
              selectedType === type.value;

            return (
              <TouchableOpacity
                key={type.value}
                style={[
                  styles.typeOption,
                  selected && styles.selectedTypeOption,
                ]}
                onPress={() =>
                  setSelectedType(type.value)
                }
              >
                <Text
                  style={[
                    styles.typeOptionText,
                    selected && styles.selectedTypeText,
                  ]}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* SEND BUTTON */}

        <TouchableOpacity
          style={[
            styles.sendButton,
            sending && styles.disabledButton,
          ]}
          onPress={handleSendNotification}
          disabled={sending}
        >
          {sending ? (
            <ActivityIndicator
              color="#FFFFFF"
              size="small"
            />
          ) : (
            <>
              <Ionicons
                name="send-outline"
                size={19}
                color="#FFFFFF"
              />

              <Text style={styles.sendButtonText}>
                Send Notification
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  // ======================================
  // MAIN SCREEN
  // ======================================

  return (
    <View style={styles.container}>
      {/* TOP NAVIGATION HEADER */}

      <View style={styles.topHeader}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            }
          }}
          accessibilityLabel="Go back"
        >
          <Ionicons
            name="arrow-back"
            size={27}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          My Notifications
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      {/* PAGE HEADING */}

      <View style={styles.pageHeading}>
        <View style={styles.headingText}>
          <Text style={styles.pageTitle}>
            Notifications
          </Text>

          <Text style={styles.pageSubtitle}>
            Stay updated with campus activities
          </Text>
        </View>

        <View style={styles.unreadCountCard}>
          <Text style={styles.unreadCount}>
            {unreadCount}
          </Text>

          <Text style={styles.unreadLabel}>
            Unread
          </Text>
        </View>
      </View>

      {/* TAB BUTTONS */}

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "myNotifications" &&
              styles.activeTab,
          ]}
          onPress={() =>
            setActiveTab("myNotifications")
          }
        >
          <Ionicons
            name="notifications-outline"
            size={18}
            color={
              activeTab === "myNotifications"
                ? "#FFFFFF"
                : "#64748B"
            }
          />

          <Text
            style={[
              styles.tabText,
              activeTab === "myNotifications" &&
                styles.activeTabText,
            ]}
          >
            My Notifications
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "create" && styles.activeTab,
          ]}
          onPress={() => setActiveTab("create")}
        >
          <Ionicons
            name="add-circle-outline"
            size={19}
            color={
              activeTab === "create"
                ? "#FFFFFF"
                : "#64748B"
            }
          />

          <Text
            style={[
              styles.tabText,
              activeTab === "create" &&
                styles.activeTabText,
            ]}
          >
            Create Notification
          </Text>
        </TouchableOpacity>
      </View>

      {/* NOTIFICATION ACTIONS */}

      {activeTab === "myNotifications" && (
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>
            Recent Notifications
          </Text>

          <TouchableOpacity
            style={[
              styles.markAllButton,
              (unreadCount === 0 || markingAll) &&
                styles.disabledMarkAll,
            ]}
            onPress={handleMarkAllAsRead}
            disabled={unreadCount === 0 || markingAll}
          >
            {markingAll ? (
              <ActivityIndicator
                size="small"
                color="#2563EB"
              />
            ) : (
              <Text style={styles.markAllText}>
                Mark all as read
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* SCREEN CONTENT */}

      <View style={styles.body}>
        {activeTab === "myNotifications"
          ? renderMyNotifications()
          : renderCreateNotification()}
      </View>
    </View>
  );
};

export default AdminNotificationsScreen;

// ======================================
// STYLES
// ======================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6FB",
  },

  // HEADER

  topHeader: {
    height: 62,
    backgroundColor: "#1E293B",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },

  backButton: {
    width: 38,
    height: 42,
    justifyContent: "center",
    alignItems: "flex-start",
    marginRight: 12,
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
  },

  headerSpacer: {
    flex: 1,
  },

  // PAGE HEADING

  pageHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 17,
    paddingTop: 23,
    paddingBottom: 17,
  },

  headingText: {
    flex: 1,
    paddingRight: 10,
  },

  pageTitle: {
    color: "#172B4D",
    fontSize: 25,
    fontWeight: "800",
  },

  pageSubtitle: {
    color: "#64748B",
    fontSize: 14,
    marginTop: 5,
  },

  unreadCountCard: {
    width: 82,
    height: 76,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },

  unreadCount: {
    color: "#2563EB",
    fontSize: 24,
    fontWeight: "800",
  },

  unreadLabel: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 2,
  },

  // TABS

  tabContainer: {
    flexDirection: "row",
    marginHorizontal: 15,
    marginBottom: 15,
    backgroundColor: "#E8EDF5",
    padding: 5,
    borderRadius: 13,
    gap: 5,
  },

  tabButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 7,
  },

  activeTab: {
    backgroundColor: "#2563EB",
  },

  tabText: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "700",
  },

  activeTabText: {
    color: "#FFFFFF",
  },

  // BODY

  body: {
    flex: 1,
  },

  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 17,
    marginBottom: 10,
  },

  sectionTitle: {
    color: "#172B4D",
    fontSize: 16,
    fontWeight: "800",
  },

  markAllButton: {
    paddingVertical: 8,
    paddingHorizontal: 11,
    borderRadius: 8,
    backgroundColor: "#E8F1FF",
  },

  disabledMarkAll: {
    opacity: 0.5,
  },

  markAllText: {
    color: "#2563EB",
    fontSize: 11,
    fontWeight: "800",
  },

  listContent: {
    paddingHorizontal: 14,
    paddingBottom: 25,
    flexGrow: 1,
  },

  // LOADING

  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    color: "#64748B",
    marginTop: 12,
    fontSize: 13,
  },

  // EMPTY STATE

  emptyContainer: {
    flex: 1,
    minHeight: 350,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
  },

  emptyTitle: {
    color: "#172B4D",
    fontSize: 20,
    fontWeight: "800",
    marginTop: 20,
  },

  emptyDescription: {
    color: "#64748B",
    fontSize: 14,
    textAlign: "center",
    marginTop: 9,
    lineHeight: 21,
  },

  // NOTIFICATION CARD

  notificationCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 15,
    marginBottom: 13,
  },

  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: "#2563EB",
  },

  notificationTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  notificationIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: "#E8F1FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  notificationContent: {
    flex: 1,
  },

  notificationTitle: {
    color: "#172B4D",
    fontSize: 15,
    fontWeight: "800",
  },

  notificationType: {
    color: "#64748B",
    fontSize: 11,
    marginTop: 4,
    textTransform: "capitalize",
  },

  unreadBadge: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },

  unreadBadgeText: {
    color: "#15803D",
    fontSize: 10,
    fontWeight: "800",
  },

  notificationMessage: {
    color: "#475569",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 13,
  },

  notificationDate: {
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 11,
  },

  notificationActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 12,
    marginTop: 13,
    gap: 10,
  },

  readButton: {
    backgroundColor: "#EFF6FF",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  readButtonText: {
    color: "#2563EB",
    fontSize: 11,
    fontWeight: "700",
  },

  deleteButton: {
    backgroundColor: "#FEF2F2",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  deleteButtonText: {
    color: "#DC2626",
    fontSize: 11,
    fontWeight: "700",
  },

  // CREATE FORM

  formScroll: {
    flex: 1,
  },

  formContent: {
    paddingHorizontal: 15,
    paddingBottom: 30,
  },

  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 17,
  },

  formHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 23,
  },

  formHeadingIcon: {
    width: 48,
    height: 48,
    borderRadius: 13,
    backgroundColor: "#E8F1FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  formTitle: {
    color: "#172B4D",
    fontSize: 18,
    fontWeight: "800",
  },

  formSubtitle: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 4,
  },

  inputLabel: {
    color: "#172B4D",
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 9,
    marginTop: 16,
  },

  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: "#DCE3ED",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 13,
    color: "#172B4D",
    fontSize: 14,
  },

  messageInput: {
    height: 125,
    paddingTop: 13,
  },

  helperText: {
    color: "#64748B",
    fontSize: 11,
    marginTop: -3,
    marginBottom: 12,
  },

  // ROLE OPTIONS

  optionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },

  roleOption: {
    width: "48%",
    minHeight: 46,
    borderWidth: 1,
    borderColor: "#DCE3ED",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    gap: 8,
  },

  selectedOption: {
    borderColor: "#2563EB",
    backgroundColor: "#EFF6FF",
  },

  roleOptionText: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "600",
  },

  selectedOptionText: {
    color: "#2563EB",
    fontWeight: "800",
  },

  // TYPE OPTIONS

  typeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  typeOption: {
    borderWidth: 1,
    borderColor: "#DCE3ED",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },

  selectedTypeOption: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },

  typeOptionText: {
    color: "#475569",
    fontSize: 11,
    fontWeight: "700",
  },

  selectedTypeText: {
    color: "#FFFFFF",
  },

  // SEND BUTTON

  sendButton: {
    height: 51,
    backgroundColor: "#2563EB",
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 25,
    gap: 9,
  },

  disabledButton: {
    opacity: 0.6,
  },

  sendButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
});
