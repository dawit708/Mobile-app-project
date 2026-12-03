import apiClient from "./apiClient";

export interface UpdateProfileRequest {
  full_name: string;
  email: string;
  phone_number: string | null;
}

export interface UpdateProfileResponse {
  success: boolean;
  message: string;
  data: {
    user_id: number | string;
    full_name: string;
    email: string;
    phone_number: string | null;
    account_status: string;
  };
}

const userApi = {
  async updateProfile(
    data: UpdateProfileRequest,
    accessToken: string
  ): Promise<UpdateProfileResponse> {
    console.log("📤 [API] Sending PUT /users/me request with data:", data);
    
    try {
      const response = await apiClient.put<UpdateProfileResponse>(
        "/users/me",
        data,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      console.log("📥 [API] Raw response from server:", response);

      // If your apiClient already unwraps .data via an interceptor, this handles it safely.
      const responseData = response.data ? response.data : response;
      
      console.log("✅ [API] Processed response:", responseData);
      return responseData as UpdateProfileResponse;

    } catch (error: any) {
      console.log("❌ [API] Request failed. Error details:", error);
      throw error; // Pass the error to the screen to show the Alert
    }
  },
};

export default userApi;