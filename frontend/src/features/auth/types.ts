export type { LoginInput, RegisterInput } from "./schemas";

export interface AuthResponse {
  access_token: string;
  refresh_token?: string;
  token_type?: string;
  expires_in?: number;
  refresh_expires_in?: number;
}

export interface UserProfile {
  id: string;
  email: string;
  role?: string;
}

export interface UserResponse extends UserProfile {
  is_active: boolean;
  created_at: string;
}
