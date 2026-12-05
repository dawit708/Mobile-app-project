import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";

import { RootState, AppDispatch } from "../../store/store";

import {
  AppNotification,
  setNotifications,
  setNotificationLoading,
  setNotificationError,
  markNotificationAsRead,
  removeNotification,
} from "../../store/slices/notificationSlice";

import notificationApi from "../../api/notificationApi";

// Colors
const COLORS = {
  primary: "#155EEF",
  background: "#F5F7FB",
  white: "#FFFFFF",
  text: "#172B4D",
  secondary: "#667085",
  border: "#E4E7EC",
  unread: "#EEF4FF",
  danger: "#D92D20",
  success: "#039855",
};

// Cross-platform alert helper (works on web too)
const showAlert = (title: string, message: string) => {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const NotificationsScreen = () => {
  const dispatch = useDispatch<AppDispatch>();

  const [deletingIds, setDeletingIds] = useState<string[]>([]);

  const { notifications, unreadCount, isLoading, error } = useSelector(
    (state: RootState) => state.notifications
  );

  const accessToken = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  // ==========================================
  // LOAD
  // ==========================================
  const loadNotifications = useCallback(async () => {
    if (!accessToken) {
      dispatch(setNotificationError("Please log in to view notifications."));
      return;
    }
    try {
      dispatch(setNotificationLoading(true));
      dispatch(setNotificationError(null));
      const data = await notificationApi.getNotifications(accessToken);
      dispatch(setNotifications(data));
    } catch (err: any) {
      console.log("Load notifications error:", err.response?.data || err.message);
      dispatch(
        setNotificationError(
          err.response?.data?.message ||
            "Unable to load notifications. Please try again."
        )
      );
    } finally {
      dispatch(setNotificationLoading(false));
    }
  }, [accessToken, dispatch]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // ==========================================
  // MARK AS READ
  // ==========================================
  const handleMarkAsRead = async (item: AppNotification) => {
    if (item.is_read || !accessToken) return;
    try {
      await notificationApi.markAsRead(item.notification_id, accessToken);
      dispatch(markNotificationAsRead(item.notification_id));
    } catch (err: any) {
      console.log("Mark read error:", err.response?.data || err.message);
      showAlert(
        "Error",
        err.response?.data?.message ||
          "Could not mark this notification as read."
      );
    }
  };

  // ==========================================
  // DELETE (actual API call)
  // ==========================================
  const performDelete = async (item: AppNotification) => {
    console.log("[DELETE] performDelete started for:", item.notification_id);

    if (!accessToken) {
      showAlert("Error", "Please log in again.");
      return;
    }

    setDeletingIds((current) =>
      current.includes(item.notification_id)
        ? current
        : [...current, item.notification_id]
    );

    try {
      console.log("[DELETE] Calling API...");
      await notificationApi.deleteNotification(
        item.notification_id,
        accessToken
      );
      console.log("[DELETE] API success, removing from Redux");
      dispatch(removeNotification(item.notification_id));
    } catch (err: any) {
      console.log(
        "[DELETE] API error:",
        err.response?.data || err.message || err
      );
      showAlert(
        "Delete Failed",
        err.response?.data?.message ||
          "Could not delete this notification. Please try again."
      );
    } finally {
      setDeletingIds((current) =>
        current.filter((id) => id !== item.notification_id)
      );
      console.log("[DELETE] Cleanup done");
    }
  };

  // ==========================================
  // HANDLE TRASH TAP (confirmation)
  // ==========================================
  const handleDelete = (item: AppNotification) => {
    console.log("[DELETE] Trash tapped for:", item.notification_id);

    if (deletingIds.includes(item.notification_id)) {
      console.log("[DELETE] Already in progress — ignored");
      return;
    }

    const confirmMsg =
      "Are you sure you want to permanently delete this notification?";

    // WEB fallback — Alert.alert doesn't work on React Native Web
    if (Platform.OS === "web" && typeof window !== "undefined") {
      if (window.confirm(confirmMsg)) {
        performDelete(item);
      }
      return;
    }

    Alert.alert("Delete notification", confirmMsg, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => performDelete(item),
      },
    ]);
  };

  // ==========================================
  // ICON
  // ==========================================
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "event_registration":
        return "calendar-outline";
      case "emergency_alert":
        return "warning-outline";
      case "announcement":
        return "megaphone-outline";
      case "service_request":
      case "service_request_status":
        return "construct-outline";
      default:
        return "notifications-outline";
    }
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    return Number.isNaN(d.getTime()) ? "Date unavailable" : d.toLocaleString();
  };

  // ==========================================
  // RENDER ITEM
  // ==========================================
  const renderNotification = ({ item }: { item: AppNotification }) => {
    const isDeleting = deletingIds.includes(item.notification_id);

    return (
      <View
        style={[
          styles.notificationCard,
          !item.is_read && styles.unreadCard,
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.iconContainer}
          onPress={() => handleMarkAsRead(item)}
        >
          <Ionicons
            name={getNotificationIcon(item.notification_type) as any}
            size={23}
            color={COLORS.primary}
          />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.notificationContent}
          onPress={() => handleMarkAsRead(item)}
        >
          <View style={styles.titleRow}>
            <Text style={styles.notificationTitle}>{item.title}</Text>
            {!item.is_read && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.notificationMessage}>{item.message}</Text>
          <Text style={styles.notificationDate}>
            {formatDate(item.created_at)}
          </Text>
          <Text style={styles.readStatus}>
            {item.is_read ? "Read" : "Tap to mark as read"}
          </Text>
        </TouchableOpacity>

        {/* 🗑️ DELETE BUTTON — enlarged + hitSlop for reliable tap */}
        <TouchableOpacity
          style={styles.deleteButton}
          activeOpacity={0.6}
          disabled={isDeleting}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          onPressIn={() => console.log("[DELETE] Press detected")}
          onPress={() => handleDelete(item)}
        >
          {isDeleting ? (
            <ActivityIndicator size="small" color={COLORS.danger} />
          ) : (
            <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
          )}
        </TouchableOpacity>
      </View>
    );
  };

  // ==========================================
  // LOADING
  // ==========================================
  if (isLoading && notifications.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading notifications...</Text>
      </View>
    );
  }

  // ==========================================
  // MAIN
  // ==========================================
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>Notifications</Text>
          <Text style={styles.subtitle}>
            Stay updated with campus activities
          </Text>
        </View>
        <View style={styles.countContainer}>
          <Text style={styles.countNumber}>{unreadCount}</Text>
          <Text style={styles.countLabel}>Unread</Text>
        </View>
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={loadNotifications}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={notifications}
        // 🔑 CRITICAL: forces item re-render when deleting state changes
        extraData={deletingIds}
        keyExtractor={(item) => item.notification_id}
        renderItem={renderNotification}
        contentContainerStyle={
          notifications.length === 0
            ? styles.emptyList
            : styles.listContent
        }
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={loadNotifications}
            tintColor={COLORS.primary}
          />
        }
        ListEmptyComponent={
          !error ? (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="notifications-off-outline"
                size={55}
                color="#98A2B3"
              />
              <Text style={styles.emptyTitle}>No notifications yet</Text>
              <Text style={styles.emptyMessage}>
                Your campus updates and alerts will appear here.
              </Text>
            </View>
          ) : undefined
        }
      />
    </View>
  );
};

export default NotificationsScreen;

// ==========================================
// STYLES
// ==========================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heading: { fontSize: 24, fontWeight: "bold", color: COLORS.text },
  subtitle: { marginTop: 5, fontSize: 13, color: COLORS.secondary },
  countContainer: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  countNumber: { fontSize: 20, fontWeight: "bold", color: COLORS.primary },
  countLabel: { fontSize: 11, color: COLORS.secondary },
  listContent: { padding: 16, paddingTop: 0, paddingBottom: 30 },
  notificationCard: {
    flexDirection: "row",
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "flex-start",
  },
  unreadCard: { backgroundColor: COLORS.unread, borderColor: "#B2CCFF" },
  iconContainer: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: "#DCE8FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  notificationContent: { flex: 1 },
  titleRow: { flexDirection: "row", alignItems: "center" },
  notificationTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: "bold",
    color: COLORS.text,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginLeft: 6,
  },
  notificationMessage: {
    marginTop: 7,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.secondary,
  },
  notificationDate: {
    marginTop: 9,
    fontSize: 11,
    color: COLORS.secondary,
  },
  readStatus: { marginTop: 5, fontSize: 11, color: COLORS.success },

  // 🔑 Bigger, easier-to-tap delete button
  deleteButton: {
    marginLeft: 8,
    borderRadius: 10,
    backgroundColor: "#FEF3F2",
    borderWidth: 1,
    borderColor: "#FECDCA",
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },

  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },
  loadingText: { marginTop: 12, color: COLORS.secondary },
  emptyList: { flexGrow: 1, justifyContent: "center" },
  emptyContainer: { alignItems: "center", padding: 30 },
  emptyTitle: {
    marginTop: 15,
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
  },
  emptyMessage: {
    marginTop: 8,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    color: COLORS.secondary,
  },
  errorContainer: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#FEE4E2",
  },
  errorText: { color: COLORS.danger, fontSize: 13 },
  retryText: {
    color: COLORS.primary,
    fontWeight: "bold",
    marginTop: 8,
  },
});