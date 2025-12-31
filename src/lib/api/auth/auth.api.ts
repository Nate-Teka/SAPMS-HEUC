// src/api/auth/auth.api.ts
import apiClient from "../client";
import API_CONFIG from "../config";
import {
  AuthProfile,
  AuthToken,
  LoginRequest,
  ResetPasswordRequest,
  ForgotPasswordRequest,
  UserProfileUpdateRequest,
  ChangePasswordRequest,
} from "./auth.types";

const { AUTH } = API_CONFIG.ENDPOINTS;
export const authApi = {
  login: async (email: string, password: string) => {
    const response = await apiClient.post(`${AUTH}/login`, {
      email,
      password,
    });
    return response.data as { token: string };
  },

  getCurrentUser: async () => {
    const response = await apiClient.get(`${AUTH}/me`);
    return response.data as AuthProfile;
  },

  updateMyProfile: async (data: UserProfileUpdateRequest) => {
    const response = await apiClient.put(`${AUTH}/profile`, data);
    return response.data as AuthProfile; // Returns the updated user profile
  },

  // --- NEW: Change Password (POST /api/auth/change-password) ---
  changePassword: async (data: ChangePasswordRequest) => {
    const response = await apiClient.post(`${AUTH}/change-password`, data);
    return response.data; // Returns success message
  },

  forgotPassword: async (data: ForgotPasswordRequest) => {
    const response = await apiClient.post(`${AUTH}/forgot-password`, data);
    return response.data;
  },

  resetPassword: async (data: ResetPasswordRequest) => {
    const response = await apiClient.post(`${AUTH}/reset-password`, data);
    return response.data;
  },
};
