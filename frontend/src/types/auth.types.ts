
export type UserRole = "Student" | "Staff" | "Admin" | "Guest";

export interface AuthUser {
  user_id: number;
  full_name: string;
  email: string;
  phone_number: string | null;
  role: UserRole;
  account_status: string;
  profile_image_url?: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  full_name: string;
  email: string;
  password: string;
  phone_number?: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  user: {
    user_id: number;
    full_name: string;
    email: string;
    phone_number: string | null;
    account_status: string;
  };
}

export interface RefreshResponse {
  success: boolean;
  message: string;
  accessToken: string;
  refreshToken: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  remainingAttempts?: number;
  lockedUntil?: string;
}
