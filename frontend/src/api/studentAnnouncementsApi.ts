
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
  updated_at?: string;
}

interface AnnouncementListResponse {
  success: boolean;
  message: string;
  data: Announcement[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface AnnouncementDetailsResponse {
  success: boolean;
  message: string;
  data: Announcement;
}

const studentAnnouncementsApi = {
  async getAnnouncements(
    accessToken: string,
    page = 1,
    limit = 10,
    search = ""
  ) {
    const response =
      await apiClient.get<AnnouncementListResponse>(
        "/announcements",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          params: {
            page,
            limit,
            ...(search.trim()
              ? { search: search.trim() }
              : {}),
          },
        }
      );

    return {
      items: response.data.data ?? [],
      pagination: response.data.pagination,
    };
  },

  async getAnnouncementById(
    accessToken: string,
    announcementId: number
  ) {
    const response =
      await apiClient.get<AnnouncementDetailsResponse>(
        `/announcements/${announcementId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

    return response.data.data;
  },
};

export default studentAnnouncementsApi;
