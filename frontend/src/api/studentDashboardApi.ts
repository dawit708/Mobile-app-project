
import apiClient from "./apiClient";

export interface Announcement {
  announcement_id: number;
  title: string;
  content: string;
  audience: string;
  status: string;
  published_at: string | null;
  expires_at: string | null;
  created_at: string;
}

export interface UniversityEvent {
  event_id: number;
  title: string;
  description: string | null;
  location: string | null;
  start_date: string;
  end_date: string;
  registration_deadline?: string | null;
  capacity?: number | null;
  image_url?: string | null;
  status: string;
}

export interface ServiceRequest {
  request_id: number;
  title: string;
  description: string;
  status: string;
  submitted_at: string;
  updated_at?: string;
  category_name?: string | null;
}

interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface ServiceRequestResponse {
  success: boolean;
  message: string;
  count: number;
  data: ServiceRequest[];
}

export interface DashboardList<T> {
  items: T[];
  total: number;
}

const studentDashboardApi = {
  async getAnnouncements(
    accessToken: string
  ): Promise<DashboardList<Announcement>> {
    const response = await apiClient.get<PaginatedResponse<Announcement>>(
      "/announcements",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: { page: 1, limit: 5 },
      }
    );

    return {
      items: response.data.data,
      total: response.data.pagination.total,
    };
  },

  async getEvents(
    accessToken: string
  ): Promise<DashboardList<UniversityEvent>> {
    const response = await apiClient.get<PaginatedResponse<UniversityEvent>>(
      "/events",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: { page: 1, limit: 5 },
      }
    );

    return {
      items: response.data.data,
      total: response.data.pagination.total,
    };
  },

  async getMyServiceRequests(
    accessToken: string
  ): Promise<ServiceRequest[]> {
    const response = await apiClient.get<ServiceRequestResponse>(
      "/service-requests/my",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    return response.data.data;
  },
};

export default studentDashboardApi;
