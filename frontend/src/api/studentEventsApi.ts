
import apiClient from "./apiClient";

export interface UniversityEvent {
  event_id: number;
  title: string;
  description: string | null;
  location: string | null;
  start_date: string;
  end_date: string;
  registration_deadline: string | null;
  capacity: number | null;
  image_url: string | null;
  status: "draft" | "published" | "cancelled" | "completed";
  created_by?: number;
  created_at?: string;
  updated_at?: string;
}

export interface EventRegistration {
  registration_id: number;
  event_id: number;
  user_id: number;
  registration_status: "registered" | "cancelled" | "attended";
  registered_at: string;
  event?: UniversityEvent;
}

interface EventListResponse {
  success: boolean;
  message: string;
  data: UniversityEvent[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface EventDetailsResponse {
  success: boolean;
  message: string;
  data: UniversityEvent;
}

interface RegistrationListResponse {
  success: boolean;
  message: string;
  data: EventRegistration[];
}

interface RegistrationResponse {
  success: boolean;
  message: string;
  data: EventRegistration;
}

const studentEventsApi = {
  // Get published events
  async getEvents(
    accessToken: string,
    page = 1,
    limit = 10,
    search = ""
  ) {
    const response = await apiClient.get<EventListResponse>("/events", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      params: {
        page,
        limit,
        ...(search.trim() ? { search: search.trim() } : {}),
      },
    });

    return {
      items: response.data.data ?? [],
      pagination: response.data.pagination,
    };
  },

  // Get one event
  async getEventById(
    accessToken: string,
    eventId: number
  ): Promise<UniversityEvent> {
    const response = await apiClient.get<EventDetailsResponse>(
      `/events/${eventId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data.data;
  },

  // Register for an event
  async registerForEvent(
    accessToken: string,
    eventId: number
  ): Promise<RegistrationResponse> {
    const response = await apiClient.post<RegistrationResponse>(
      `/events/${eventId}/register`,
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data;
  },

  // Cancel event registration
  async cancelRegistration(
    accessToken: string,
    eventId: number
  ): Promise<RegistrationResponse> {
    const response = await apiClient.patch<RegistrationResponse>(
      `/events/${eventId}/cancel-registration`,
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data;
  },

  // Get student's event registrations
  async getMyRegistrations(
    accessToken: string
  ): Promise<EventRegistration[]> {
    const response = await apiClient.get<RegistrationListResponse>(
      "/events/my-registrations",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data.data ?? [];
  },
};

export default studentEventsApi;
