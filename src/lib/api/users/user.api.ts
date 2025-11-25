import apiClient from "../client";
import {
  ApiUser,
  ApiResponse,
  UpdateUserRequest,
  UpdateUserPrivilegesRequest,
  CreateUserRequest,
} from "./user.types";
import API_CONFIG from "../config";

const { USERS } = API_CONFIG.ENDPOINTS;

interface GetUsersParams {
  page: number;
  size: number;
  q?: string;
}

export const userApi = {
  getUsers: async ({ page = 0, size = 10, q = "" }: GetUsersParams) => {
    const response = await apiClient.get(`${USERS}/all-users`, {
      params: { page, size, q },
    });
    return response.data as ApiResponse<ApiUser>;
  },

  getUserById: async (id: number) => {
    const response = await apiClient.get(`${USERS}/${id}`);
    return response.data as ApiUser;
  },

  create: async (data: CreateUserRequest) => {
    const response = await apiClient.post<ApiUser>(`${USERS}/create`, data);
    return response.data;
  },

  updateUser: async (id: number, data: UpdateUserRequest) => {
    const response = await apiClient.put(`${USERS}/${id}`, data);
    return response.data as ApiUser;
  },

  updateUserPrivileges: async (
    id: number,
    data: UpdateUserPrivilegesRequest
  ) => {
    const response = await apiClient.put(`${USERS}/${id}/privileges`, data);
    return response.data as ApiUser;
  },

  deleteUser: async (id: number) => {
    const response = await apiClient.delete(`${USERS}/${id}`);
    return response.data;
  },
  resetPassword: async (id: number) => {
    const response = await apiClient.post(`${USERS}/${id}/reset-password`);
    return response.data;
  },
};
