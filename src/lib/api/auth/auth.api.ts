// src/api/auth/auth.api.ts
import apiClient from "../client";
import API_CONFIG from "../config";
import { AuthProfile, AuthToken } from "./auth.types";
import { LoginRequest } from "./auth.types";

const {AUTH} = API_CONFIG.ENDPOINTS;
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
};
