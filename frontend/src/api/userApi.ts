
import apiClient from "./apiClient";
import type { ImagePickerAsset } from "expo-image-picker";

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
    profile_image_url?: string | null;
  };
}

export interface ProfilePhotoResponse {
  success: boolean;
  message: string;
  data: {
    user_id: number | string;
    full_name: string;
    profile_image_url: string | null;
    updated_at: string;
  };
}
export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

export interface ChangePasswordResponse {
  success: boolean;
  message: string;
}


const userApi = {
  // Update personal information
  async updateProfile(
    data: UpdateProfileRequest,
    accessToken: string
  ): Promise<UpdateProfileResponse> {
    const response = await apiClient.put<UpdateProfileResponse>(
      "/users/me",
      data,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data;
  },

  // Upload or replace profile photo
  async uploadProfilePhoto(
    asset: ImagePickerAsset,
    accessToken: string
  ): Promise<ProfilePhotoResponse> {
    const formData = new FormData();

    if (asset.file) {
      // Web browser: use the actual selected File object.
      formData.append("profile_photo", asset.file);
    } else {
      // Android/iOS: use the local image URI.
      const extension =
        asset.uri.split(".").pop()?.split("?")[0] || "jpg";

      const mimeType = asset.mimeType || "image/jpeg";

      formData.append(
        "profile_photo",
        {
          uri: asset.uri,
          name: `profile-${Date.now()}.${extension}`,
          type: mimeType,
        } as unknown as Blob
      );
    }

    const response = await apiClient.post<ProfilePhotoResponse>(
      "/users/me/profile-photo",
      formData,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "multipart/form-data",
        },
        timeout: 60000,
      }
    );

    return response.data;
  },

  // Remove profile photo
  async deleteProfilePhoto(
    accessToken: string
  ): Promise<ProfilePhotoResponse> {
    const response = await apiClient.delete<ProfilePhotoResponse>(
      "/users/me/profile-photo",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data;
  },

async changePassword(
  data: ChangePasswordRequest,
  accessToken: string
): Promise<ChangePasswordResponse> {
  const response = await apiClient.put<ChangePasswordResponse>(
    "/users/me/change-password",
    data,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  return response.data;
},


};

export default userApi;
