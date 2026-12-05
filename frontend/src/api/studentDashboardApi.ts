
import apiClient from "./apiClient";

// ANNOUNCEMENTS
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

// UNIVERSITY EVENTS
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

// SERVICE REQUEST
export interface ServiceRequest {
  request_id: number;
  user_id?: number;
  category_id?: number;
  title: string;
  description: string;
  priority?: string | null;
  status: string;
  location_description?: string | null;
  submitted_at: string;
  updated_at?: string | null;
  completed_at?: string | null;
  category_name?: string | null;
}

// SERVICE CATEGORY
export interface ServiceCategory {
  category_id: number;
  category_name: string;
  description?: string | null;
  is_active: boolean;
}

// EMERGENCY CONTACT
export interface EmergencyContact {
  contact_id: number;
  contact_name: string;
  department: string | null;
  phone_number: string;
  email: string | null;
  description: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

// CREATE SERVICE REQUEST PAYLOAD
export interface CreateServiceRequestPayload {
  category_id: number;
  title: string;
  description: string;
  priority: "low" | "normal" | "high";
  location_description?: string;
  client_request_id?: string;
}

// PAGINATED RESPONSE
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

// SERVICE REQUEST LIST RESPONSE
interface ServiceRequestResponse {
  success: boolean;
  message: string;
  count: number;
  data: ServiceRequest[];
}

// SERVICE CATEGORY RESPONSE
interface ServiceCategoryResponse {
  success: boolean;
  count: number;
  data: ServiceCategory[];
}

// EMERGENCY CONTACT RESPONSE
interface EmergencyContactResponse {
  success: boolean;
  message: string;
  count: number;
  data: EmergencyContact[];
}

// CREATE SERVICE REQUEST RESPONSE
interface CreateServiceRequestResponse {
  success: boolean;
  message: string;
  data: ServiceRequest;
}

// DASHBOARD LIST
export interface DashboardList<T> {
  items: T[];
  total: number;
}

// API METHODS
const studentDashboardApi = {
  // GET ANNOUNCEMENTS
  async getAnnouncements(
    accessToken: string
  ): Promise<DashboardList<Announcement>> {
    const response =
      await apiClient.get<PaginatedResponse<Announcement>>(
        "/announcements",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          params: {
            page: 1,
            limit: 5,
          },
        }
      );

    return {
      items: response.data.data,
      total: response.data.pagination.total,
    };
  },

  // DELETE SERVICE REQUEST
  async deleteServiceRequest(
    accessToken: string,
    requestId: number
  ) {
    const response = await apiClient.delete(
      `/service-requests/${requestId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data;
  },

  // GET EVENTS
  async getEvents(
    accessToken: string
  ): Promise<DashboardList<UniversityEvent>> {
    const response =
      await apiClient.get<PaginatedResponse<UniversityEvent>>(
        "/events",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          params: {
            page: 1,
            limit: 5,
          },
        }
      );

    return {
      items: response.data.data,
      total: response.data.pagination.total,
    };
  },

  // GET MY SERVICE REQUESTS
  async getMyServiceRequests(
    accessToken: string
  ): Promise<ServiceRequest[]> {
    const response =
      await apiClient.get<ServiceRequestResponse>(
        "/service-requests/my",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

    return response.data.data;
  },

  // GET ACTIVE SERVICE CATEGORIES
  async getServiceCategories(
    accessToken: string
  ): Promise<ServiceCategory[]> {
    const response =
      await apiClient.get<ServiceCategoryResponse>(
        "/service-categories",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

    return response.data.data;
  },

  // CREATE SERVICE REQUEST
  async createServiceRequest(
    accessToken: string,
    payload: CreateServiceRequestPayload
  ): Promise<ServiceRequest> {
    const response =
      await apiClient.post<CreateServiceRequestResponse>(
        "/service-requests",
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

    return response.data.data;
  },

  // GET PUBLIC EMERGENCY CONTACTS
  async getEmergencyContacts(): Promise<EmergencyContact[]> {
    const response =
      await apiClient.get<EmergencyContactResponse>(
        "/emergency-contacts"
      );

    return response.data.data.filter(
      (contact) => contact.is_active
    );
  },
};

export default studentDashboardApi;
