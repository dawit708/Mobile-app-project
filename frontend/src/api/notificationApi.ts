
import apiClient from "./apiClient";
import { AppNotification } from "../store/slices/notificationSlice";

// ======================================
// RESPONSE TYPES
// ======================================

interface NotificationResponse {
  success: boolean;
  count: number;
  data: AppNotification[];
}

interface SingleNotificationResponse {
  success: boolean;
  message: string;
  data: AppNotification;
}

interface DeleteNotificationResponse {
  success: boolean;
  message: string;
}

interface SendNotificationResponse {
  success: boolean;
  message: string;
  recipient_count: number;
  data: AppNotification[];
}

// ======================================
// REQUEST TYPES
// ======================================

export interface SendNotificationToAdminPayload {
  title: string;
  message: string;
}

// ======================================
// NOTIFICATION API
// ======================================

const notificationApi = {
  // --------------------------------------
  // 1. GET ALL NOTIFICATIONS
  // --------------------------------------
  async getNotifications(accessToken: string): Promise<AppNotification[]> {
    const response = await apiClient.get<NotificationResponse>(
      "/notifications",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data.data;
  },

  // --------------------------------------
  // 2. MARK ONE NOTIFICATION AS READ
  // --------------------------------------
  async markAsRead(
    notificationId: string,
    accessToken: string
  ): Promise<AppNotification> {
    const response = await apiClient.patch<SingleNotificationResponse>(
      `/notifications/${notificationId}/read`,
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data.data;
  },

  // --------------------------------------
  // 3. DELETE ONE NOTIFICATION
  // --------------------------------------
  async deleteNotification(
    notificationId: string,
    accessToken: string
  ): Promise<void> {
    await apiClient.delete<DeleteNotificationResponse>(
      `/notifications/${notificationId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
  },

  // --------------------------------------
  // 4. STUDENT SENDS NOTIFICATION TO ADMIN
  // --------------------------------------
  async sendNotificationToAdmin(
    payload: SendNotificationToAdminPayload,
    accessToken: string
  ): Promise<SendNotificationResponse> {
    const response = await apiClient.post<SendNotificationResponse>(
      "/notifications/to-admin",
      payload,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data;
  },
};

export default notificationApi;
