
import authApi from "../api/authApi";
import tokenService from "./tokenService";

import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  AuthUser,
} from "../types/auth.types";

export interface RestoredSession {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

const authService = {
  // Login and save authentication tokens
  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await authApi.login(data);

    await tokenService.saveTokens(
      response.accessToken,
      response.refreshToken
    );

    return response;
  },

  // Register a new Student account
  async register(data: RegisterRequest): Promise<RegisterResponse> {
    return authApi.register(data);
  },

  // Restore an existing session when the app starts
  async restoreSession(): Promise<RestoredSession | null> {
    const accessToken = await tokenService.getAccessToken();
    const refreshToken = await tokenService.getRefreshToken();

    if (!refreshToken) {
      await tokenService.clearTokens();
      return null;
    }

    // First try the existing access token
    if (accessToken) {
      try {
        const user = await authApi.getProfile(accessToken);

        return {
          user,
          accessToken,
          refreshToken,
        };
      } catch {
        // Access token may have expired.
        // Try refreshing it below.
      }
    }

    // Refresh the access token
    try {
      const refreshed = await authApi.refresh(refreshToken);

      await tokenService.saveTokens(
        refreshed.accessToken,
        refreshed.refreshToken
      );

      const user = await authApi.getProfile(
        refreshed.accessToken
      );

      return {
        user,
        accessToken: refreshed.accessToken,
        refreshToken: refreshed.refreshToken,
      };
    } catch {
      // Refresh failed. Clear the invalid local session.
      await tokenService.clearTokens();
      return null;
    }
  },

  // Refresh the current access token
  async refreshSession(): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    const refreshToken = await tokenService.getRefreshToken();

    if (!refreshToken) {
      throw new Error("No refresh token available.");
    }

    const response = await authApi.refresh(refreshToken);

    await tokenService.saveTokens(
      response.accessToken,
      response.refreshToken
    );

    return {
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
    };
  },

  // Logout: revoke the refresh token and clear local credentials
  async logout(): Promise<void> {
    const refreshToken = await tokenService.getRefreshToken();

    try {
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch {
      // Continue with local logout even if the server is unavailable.
    } finally {
      await tokenService.clearTokens();
    }
  },
};

export default authService;
