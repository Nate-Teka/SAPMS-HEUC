import apiClient from "../client";
import API_CONFIG from "../config";
import { AverageGPA, GpaTrends } from "./department.hooks";
import { Department, DepartmentRequest, SimpleUser } from "./department.types";

const { DEPARTMENTS } = API_CONFIG.ENDPOINTS;

export const getDepartments = async (): Promise<Department[]> => {
  const response = await apiClient.get<Department[]>(DEPARTMENTS);
  return response.data;
};

export const createDepartment = async (data: DepartmentRequest): Promise<Department> => {
  const response = await apiClient.post<Department>(`${DEPARTMENTS}/create`, data);
  return response.data;
};

export const deleteDepartment = async (id: number): Promise<void> => {
  await apiClient.delete(`${DEPARTMENTS}/${id}`);
};

export const assignDepartmentHead = async (
  departmentId: number,
  userId: number
): Promise<SimpleUser> => {
  // Your controller uses Long for IDs, so we send numbers
  const response = await apiClient.put<SimpleUser>(
    `${DEPARTMENTS}/${departmentId}/assign-head/${userId}`
  );
  return response.data;
};

export const getUnassignedHeads = async (): Promise<SimpleUser[]> => {
  const response = await apiClient.get<SimpleUser[]>(
    `${DEPARTMENTS}/unassigned-heads`
  );
  return response.data;
};

export const getUnassignedInstructors = async (): Promise<SimpleUser[]> => {
  const response = await apiClient.get<SimpleUser[]>(
    `${DEPARTMENTS}/unassigned-instructors`
  );
  return response.data;
};

export const getAverageGPA = async (): Promise<AverageGPA[]> => {
  const response = await apiClient.get<AverageGPA[]>(`${DEPARTMENTS}/average-gpa`);
  return response.data;
}

export const getGPATrends = async (): Promise<GpaTrends[]> => {
  const response = await apiClient.get<GpaTrends[]>(`${DEPARTMENTS}/department-performance`);
  console.log("Reposonse",response.data);
  return response.data;
}

