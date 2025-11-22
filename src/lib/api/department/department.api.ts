import apiClient from "@/lib/api/client";
import API_CONFIG from "@/lib/api/config";
import { Course, CreateCourseRequest, Program } from "./department.types";
import { PagedResponse } from "../registrar/registrar.types";

export interface Department {
  id: number;
  name: string;
  code?: string;
  description?: string;
}

// --- NEW: Assign Department Head ---
export const assignDepartmentHead = async (
  departmentId: number,
  userId: number
) => {
  const response = await apiClient.put(
    `${API_CONFIG.ENDPOINTS.DEPARTMENTS}/${departmentId}/assign-head/${userId}`
  );
  return response.data;
};

// --- NEW: Fetch Unassigned Heads ---
export const getUnassignedHeads = async () => {
  const response = await apiClient.get(
    `${API_CONFIG.ENDPOINTS.DEPARTMENTS}/unassigned-heads`
  );
  return response.data;
};

export const getDepartments = async (): Promise<Department[]> => {
  const response = await apiClient.get(API_CONFIG.ENDPOINTS.DEPARTMENTS);
  return response.data;
};

export const deleteDepartment = async (id: number): Promise<void> => {
  await apiClient.delete(`${API_CONFIG.ENDPOINTS.DEPARTMENTS}/${id}`);
};

export const createDepartment = async (data: { name: string }) => {
  const response = await apiClient.post(
    `${API_CONFIG.ENDPOINTS.DEPARTMENTS}/create`,
    data
  );
  return response.data;
};

export const getCoursesByDepartment = async (
  departmentId: number
): Promise<PagedResponse<Course>> => {
  const response = await apiClient.get(
    `${API_CONFIG.ENDPOINTS.COURSES}/by-department/${departmentId}?page=0&size=20`
  );
  return response.data;
};

export const getProgramsByDepartment = async (
  departmentId: number
): Promise<Program[]> => {
  const response = await apiClient.get(
    `${API_CONFIG.ENDPOINTS.DEPARTMENTS}/${departmentId}/programs`
  );
  return response.data;
};

export const createCourse = async (
  courseData: CreateCourseRequest
): Promise<Course> => {
  const response = await apiClient.post(
    API_CONFIG.ENDPOINTS.COURSES,
    courseData
  );
  return response.data;
};