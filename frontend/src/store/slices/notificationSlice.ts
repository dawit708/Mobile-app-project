
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface AppNotification {
  notification_id: string;
  title: string;
  message: string;
  notification_type: string;
  is_read: boolean;
  created_at: string;
  user_id?: string;
  related_entity_type?: string | null;
  related_entity_id?: string | null;
  read_at?: string | null;
}

interface NotificationState {
  notifications: AppNotification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
};

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    setNotifications(state, action: PayloadAction<AppNotification[]>) {
      state.notifications = action.payload;
      state.unreadCount = action.payload.filter(
        (notification) => !notification.is_read
      ).length;
      state.error = null;
    },

    addNotification(state, action: PayloadAction<AppNotification>) {
      const exists = state.notifications.some(
        (item) =>
          item.notification_id === action.payload.notification_id
      );

      if (!exists) {
        state.notifications.unshift(action.payload);

        if (!action.payload.is_read) {
          state.unreadCount += 1;
        }
      }
    },

    markNotificationAsRead(state, action: PayloadAction<string>) {
      const notification = state.notifications.find(
        (item) => item.notification_id === action.payload
      );

      if (notification && !notification.is_read) {
        notification.is_read = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },

    markAllNotificationsAsRead(state) {
      state.notifications.forEach((notification) => {
        notification.is_read = true;
      });
      state.unreadCount = 0;
    },

    removeNotification(state, action: PayloadAction<string>) {
      state.notifications = state.notifications.filter(
        (notification) =>
          notification.notification_id !== action.payload
      );

      state.unreadCount = state.notifications.filter(
        (notification) => !notification.is_read
      ).length;
    },

    clearNotifications(state) {
      state.notifications = [];
      state.unreadCount = 0;
      state.error = null;
    },

    setNotificationLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },

    setNotificationError(
      state,
      action: PayloadAction<string | null>
    ) {
      state.error = action.payload;
    },
  },
});

export const {
  setNotifications,
  addNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  removeNotification,
  clearNotifications,
  setNotificationLoading,
  setNotificationError,
} = notificationSlice.actions;

export default notificationSlice.reducer;
