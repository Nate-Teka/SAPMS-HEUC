// src/lib/api/login-history/login-history.api.ts

import apiClient from "@/lib/api/client";
import API_CONFIG from "@/lib/api/config";
import { LoginHistoryResponsePage } from "./login-history.types";

export const getLoginHistory = async (
  page: number = 0, 
  size: number = 10,
  search?: string
): Promise<LoginHistoryResponsePage> => {
  
  const response = await apiClient.get<LoginHistoryResponsePage>(
    API_CONFIG.ENDPOINTS.LOGIN_HISTORY, 
    {
      params: {
        page,
        size,
        search, 
      },
    }
  );
  
  return response.data;
};