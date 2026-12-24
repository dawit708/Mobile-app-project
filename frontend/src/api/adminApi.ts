
import apiClient from "./axiosInstance";

// ======================================
// ANNOUNCEMENTS
// ======================================

export type AnnouncementAudience =
  | "all"
  | "student"
  | "staff"
  | "guest";

export type AnnouncementStatus =
  | "draft"
  | "published";

export const adminAnnouncementApi = {
  getAll: (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: AnnouncementStatus;
    audience?: AnnouncementAudience;
  } = {}) =>
    apiClient.get("/announcements", { params }),

  getById: (id: number) =>
    apiClient.get(`/announcements/${id}`),

  create: (data: {
    title: string;
    content: string;
    audience: AnnouncementAudience;
    status: AnnouncementStatus;
    published_at?: string | null;
    expires_at?: string | null;
  }) =>
    apiClient.post("/announcements", data),

  update: (
    id: number,
    data: {
      title?: string;
      content?: string;
      audience?: AnnouncementAudience;
      status?: AnnouncementStatus;
      published_at?: string | null;
      expires_at?: string | null;
    }
  ) =>
    apiClient.patch(`/announcements/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/announcements/${id}`),
};

// ======================================
// EVENTS
// ======================================

export type EventStatus =
  | "draft"
  | "published"
  | "cancelled"
  | "completed";

export const adminEventApi = {
  getAll: (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: EventStatus;
  } = {}) =>
    apiClient.get("/events", { params }),

  getById: (id: number) =>
    apiClient.get(`/events/${id}`),

  create: (data: {
    title: string;
    description?: string;
    location?: string;
    start_date: string;
    end_date: string;
    registration_deadline?: string | null;
    capacity?: number | null;
    image_url?: string | null;
    status: EventStatus;
  }) =>
    apiClient.post("/events", data),

  update: (
    id: number,
    data: {
      title?: string;
      description?: string;
      location?: string;
      start_date?: string;
      end_date?: string;
      registration_deadline?: string | null;
      capacity?: number | null;
      image_url?: string | null;
      status?: EventStatus;
    }
  ) =>
    apiClient.put(`/events/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/events/${id}`),
};

// ======================================
// CLUBS
// ======================================

export const adminClubApi = {
  getAll: (params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    status?: "active" | "inactive";
  } = {}) =>
    apiClient.get("/clubs/admin/all", { params }),

  getById: (id: number) =>
    apiClient.get(`/clubs/${id}`),

  create: (data: {
    club_name: string;
    description?: string;
    category?: string;
    contact_email?: string;
    image_url?: string;
    status?: "active" | "inactive";
  }) =>
    apiClient.post("/clubs", data),

  update: (
    id: number,
    data: {
      club_name?: string;
      description?: string;
      category?: string;
      contact_email?: string;
      image_url?: string;
      status?: "active" | "inactive";
    }
  ) =>
    apiClient.put(`/clubs/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/clubs/${id}`),

  getMemberships: (clubId: number) =>
    apiClient.get(`/clubs/${clubId}/memberships`),

  approveMembership: (membershipId: number) =>
    apiClient.patch(
      `/clubs/memberships/${membershipId}/approve`
    ),

  rejectMembership: (membershipId: number) =>
    apiClient.delete(
      `/clubs/memberships/${membershipId}/reject`
    ),
};

// ======================================
// FACILITIES
// ======================================

export const adminFacilityApi = {
  getAll: (params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    status?: "active" | "inactive";
  } = {}) =>
    apiClient.get("/facilities/admin/all", { params }),

  getById: (id: number) =>
    apiClient.get(`/facilities/${id}`),

  create: (data: {
    facility_name: string;
    description?: string;
    category?: string;
    building_name?: string;
    location_description?: string;
    latitude?: number;
    longitude?: number;
    contact_number?: string;
    opening_hours?: string;
    image_url?: string;
    status?: "active" | "inactive";
  }) =>
    apiClient.post("/facilities", data),

  update: (
    id: number,
    data: {
      facility_name?: string;
      description?: string;
      category?: string;
      building_name?: string;
      location_description?: string;
      latitude?: number;
      longitude?: number;
      contact_number?: string;
      opening_hours?: string;
      image_url?: string;
      status?: "active" | "inactive";
    }
  ) =>
    apiClient.put(`/facilities/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/facilities/${id}`),
};

// ======================================
// SERVICE REQUESTS
// ======================================

export const adminServiceRequestApi = {
  getAll: (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  } = {}) =>
    apiClient.get("/service-requests/admin/all", { params }),

  getById: (id: number) =>
    apiClient.get(`/service-requests/${id}`),
};

// ======================================
// FEEDBACK
// ======================================

export type FeedbackStatus =
  | "under_review"
  | "responded"
  | "closed";

export const adminFeedbackApi = {
  getAll: () =>
    apiClient.get("/feedback/admin/all"),

  getById: (id: number) =>
    apiClient.get(`/feedback/${id}`),

  updateStatus: (
    id: number,
    data: {
      status: FeedbackStatus;
      admin_response?: string;
    }
  ) =>
    apiClient.patch(`/feedback/${id}/status`, data),
};

// ======================================
// EMERGENCY CONTACTS
// ======================================

export const adminEmergencyContactApi = {
  getAll: () =>
    apiClient.get("/emergency-contacts/admin/all"),

  getById: (id: number) =>
    apiClient.get(`/emergency-contacts/${id}`),

  create: (data: {
    contact_name: string;
    phone_number: string;
    department?: string;
    email?: string;
    description?: string;
    is_active?: boolean;
  }) =>
    apiClient.post("/emergency-contacts", data),

  update: (
    id: number,
    data: {
      contact_name?: string;
      phone_number?: string;
      department?: string;
      email?: string;
      description?: string;
      is_active?: boolean;
    }
  ) =>
    apiClient.patch(`/emergency-contacts/${id}`, data),

  deactivate: (id: number) =>
    apiClient.delete(`/emergency-contacts/${id}`),
};

// ======================================
// NOTIFICATIONS
// ======================================

// Role IDs from your PostgreSQL roles table:
//
// 1 = Student
// 2 = Staff
// 3 = Admin
// 4 = Guest
// null = All roles

export type NotificationRoleId = 1 | 2 | 3 | 4;

export type NotificationType =
  | "announcement"
  | "event"
  | "service_request"
  | "feedback"
  | "general"
  | "emergency";

// Notification response from the database
export interface AdminNotification {
  notification_id: number;
  user_id: number;
  title: string;
  message: string;
  notification_type: NotificationType;
  related_entity_type: string | null;
  related_entity_id: number | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

// Data sent by Admin
export interface CreateAdminNotificationData {
  // null means all roles
  role_id: NotificationRoleId | null;

  title: string;
  message: string;
  notification_type: NotificationType;

  related_entity_type?: string | null;
  related_entity_id?: number | null;
}

// ======================================
// ADMIN NOTIFICATION API
// ======================================

export const adminNotificationApi = {
  // Send notification to a selected role
  // Requires backend support for role_id.
  create: (data: CreateAdminNotificationData) =>
    apiClient.post("/notifications", data),

  // Get logged-in Admin's own notifications
  getMyNotifications: () =>
    apiClient.get("/notifications"),

  // Get logged-in Admin's unread notifications
  getUnread: () =>
    apiClient.get("/notifications/unread"),

  // Mark one notification as read
  markAsRead: (id: number) =>
    apiClient.patch(`/notifications/${id}/read`),

  // Mark all notifications as read
  markAllAsRead: () =>
    apiClient.patch("/notifications/read-all"),

  // Delete one notification
  delete: (id: number) =>
    apiClient.delete(`/notifications/${id}`),
};
