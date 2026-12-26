
import apiClient from "./apiClient";

// ==========================================
// STAFF ASSIGNED SERVICE REQUEST
// ==========================================

export interface StaffAssignedServiceRequest {
  request_id: number;
  assignment_id: number;
  assignment_status: string;
  assigned_at: string;

  user_id: number;
  category_id: number | null;
  category_name: string | null;

  title: string;
  description: string;
  priority: string;
  status: string;

  location_description: string | null;

  requester_name: string;
  requester_email: string;

  submitted_at: string;
  updated_at: string | null;
  completed_at: string | null;
}

// ==========================================
// API RESPONSE
// ==========================================

interface AssignedRequestsResponse {
  success: boolean;
  message: string;
  count: number;
  data: StaffAssignedServiceRequest[];
}

// ==========================================
// UPDATE STATUS
// ==========================================

export type StaffRequestStatus =
  | "accepted"
  | "in_progress"
  | "completed"
  | "rejected";

// ==========================================
// STAFF SERVICE REQUEST API
// ==========================================

const staffServiceRequestApi = {

  // GET ASSIGNED SERVICE REQUESTS

  async getAssignedServiceRequests(): Promise<
    StaffAssignedServiceRequest[]
  > {
    const response =
      await apiClient.get<AssignedRequestsResponse>(
        "/service-requests/staff/assigned"
      );

    return response.data.data;
  },

  // UPDATE ASSIGNED REQUEST STATUS

  async updateAssignedRequestStatus(
    requestId: number,
    status: StaffRequestStatus,
    comment?: string
  ) {
    const response = await apiClient.patch(
      `/service-requests/${requestId}/status`,
      {
        status,
        comment,
      }
    );

    return response.data;
  },
};

export default staffServiceRequestApi;
