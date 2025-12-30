import apiClient from "@/lib/api/client";
import API_CONFIG from "@/lib/api/config";
import { StatusSummary, DepartmentStatus, Cohort } from "./graduation.types";

const { GRADUATION } = API_CONFIG.ENDPOINTS;

export const graduationApi = {
  getStatusSummary: async (semesterId?: number): Promise<StatusSummary> => {
    const params = semesterId ? { semesterId } : {};
    const response = await apiClient.get<StatusSummary>(`${GRADUATION}/status-summary`, { params });
    return response.data;
  },

  getDepartmentStatus: async (semesterId?: number): Promise<DepartmentStatus[]> => {
    const params = semesterId ? { semesterId } : {};
    const response = await apiClient.get<DepartmentStatus[]>(`${GRADUATION}/by-department`, { params });
    return response.data;
  },

  getCohorts: async (semesterId?: number): Promise<Cohort[]> => {
    const params = semesterId ? { semesterId } : {};
    const response = await apiClient.get<Cohort[]>(`${GRADUATION}/cohorts`, { params });
    return response.data;
  },
};