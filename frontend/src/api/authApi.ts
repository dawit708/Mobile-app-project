
import apiClient from "./apiClient";

import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshResponse,
  AuthUser,
} from "../types/auth.types";

const authApi = {
  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>(
      "/auth/login",
      data
    );

    return response.data;
  },

  async register(data: RegisterRequest): Promise<RegisterResponse> {
    const response = await apiClient.post<RegisterResponse>(
      "/auth/register",
      data
    );

    return response.data;
  },

  async refresh(refreshToken: string): Promise<RefreshResponse> {
    const response = await apiClient.post<RefreshResponse>(
      "/auth/refresh",
      { refreshToken }
    );

    return response.data;
  },

  async logout(refreshToken: string): Promise<void> {
    await apiClient.post("/auth/logout", {
      refreshToken,
    });
  },

  async getProfile(accessToken: string): Promise<AuthUser> {
    const response = await apiClient.get("/auth/profile", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return response.data.user;
  },
};

export default authApi;
