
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
  // Get all announcements
  getAll: (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: AnnouncementStatus;
    audience?: AnnouncementAudience;
  } = {}) =>
    apiClient.get("/announcements", { params }),

  // Get announcement by ID
  getById: (id: number) =>
    apiClient.get(`/announcements/${id}`),

  // Create announcement
  create: (data: {
    title: string;
    content: string;
    audience: AnnouncementAudience;
    status: AnnouncementStatus;
    published_at?: string | null;
    expires_at?: string | null;
  }) =>
    apiClient.post("/announcements", data),

  // Update announcement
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

  // Delete announcement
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
  // Get all events
  getAll: (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: EventStatus;
  } = {}) =>
    apiClient.get("/events", { params }),

  // Get event by ID
  getById: (id: number) =>
    apiClient.get(`/events/${id}`),

  // Create event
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

  // Update event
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

  // Delete event
  delete: (id: number) =>
    apiClient.delete(`/events/${id}`),
};

// ======================================
// CLUBS
// ======================================

export const adminClubApi = {
  // Get all clubs, including inactive clubs
  getAll: (params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    status?: "active" | "inactive";
  } = {}) =>
    apiClient.get("/clubs/admin/all", { params }),

  // Get club by ID
  getById: (id: number) =>
    apiClient.get(`/clubs/${id}`),

  // Create club
  create: (data: {
    club_name: string;
    description?: string;
    category?: string;
    contact_email?: string;
    image_url?: string;
    status?: "active" | "inactive";
  }) =>
    apiClient.post("/clubs", data),

  // Update club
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

  // Delete club
  delete: (id: number) =>
    apiClient.delete(`/clubs/${id}`),

  // Get club membership requests
  getMemberships: (clubId: number) =>
    apiClient.get(`/clubs/${clubId}/memberships`),

  // Approve membership request
  approveMembership: (membershipId: number) =>
    apiClient.patch(
      `/clubs/memberships/${membershipId}/approve`
    ),

  // Reject membership request
  rejectMembership: (membershipId: number) =>
    apiClient.delete(
      `/clubs/memberships/${membershipId}/reject`
    ),
};

// ======================================
// FACILITIES
// ======================================

export const adminFacilityApi = {
  // Get all facilities
  getAll: (params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    status?: "active" | "inactive";
  } = {}) =>
    apiClient.get("/facilities/admin/all", { params }),

  // Get facility by ID
  getById: (id: number) =>
    apiClient.get(`/facilities/${id}`),

  // Create facility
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

  // Update facility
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

  // Delete facility
  delete: (id: number) =>
    apiClient.delete(`/facilities/${id}`),
};

// ======================================
// SERVICE REQUESTS
// ======================================

export const adminServiceRequestApi = {
  // Get all service requests
  getAll: (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  } = {}) =>
    apiClient.get("/service-requests/admin/all", { params }),

  // Get service request details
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
  // Get all feedback
  getAll: () =>
    apiClient.get("/feedback/admin/all"),

  // Get feedback details
  getById: (id: number) =>
    apiClient.get(`/feedback/${id}`),

  // Update feedback status and response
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
  // Get all emergency contacts
  getAll: () =>
    apiClient.get("/emergency-contacts/admin/all"),

  // Get emergency contact by ID
  getById: (id: number) =>
    apiClient.get(`/emergency-contacts/${id}`),

  // Create emergency contact
  create: (data: {
    contact_name: string;
    phone_number: string;
    department?: string;
    email?: string;
    description?: string;
    is_active?: boolean;
  }) =>
    apiClient.post("/emergency-contacts", data),

  // Update emergency contact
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

  // Deactivate emergency contact
  deactivate: (id: number) =>
    apiClient.delete(`/emergency-contacts/${id}`),
};

// ======================================
// NOTIFICATIONS
// ======================================

export const adminNotificationApi = {
  // Create notification for a specific user
  create: (data: {
    user_id: number;
    title: string;
    message: string;
    notification_type: string;
    related_entity_type?: string | null;
    related_entity_id?: number | null;
  }) =>
    apiClient.post("/notifications", data),

  // Get logged-in Admin's own notifications
  getMyNotifications: () =>
    apiClient.get("/notifications"),

  // Get logged-in Admin's unread notifications
  getUnread: () =>
    apiClient.get("/notifications/unread"),
};
