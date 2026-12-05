
import apiClient from "./apiClient";
import { AppNotification } from "../store/slices/notificationSlice";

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

const notificationApi = {
  // Get all notifications for the authenticated user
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

  // Mark one notification as read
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

  // Delete one notification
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
};

export default notificationApi;
