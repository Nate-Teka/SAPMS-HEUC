import apiClient from "../client";
import API_CONFIG from "../config";
import { Instructor, AssignStaffRequest } from "./instructor.types";

const { DEPARTMENTS } = API_CONFIG.ENDPOINTS;

export const instructorApi = {
  getInstructorsByDepartment: async (
    departmentId: number
  ): Promise<Instructor[]> => {
    const response = await apiClient.get<Instructor[]>(
      `${DEPARTMENTS}/${departmentId}/instructors`
    );
    return response.data;
  },
  getUnassignedInstructors: async (): Promise<Instructor[]> => {
    const response = await apiClient.get<Instructor[]>(
      `${DEPARTMENTS}/unassigned-instructors`
    );
    return response.data;
  },
  assignStaffToDepartment: async ({
    departmentId,
    userId,
  }: {
    departmentId: number;
    userId: number;
  }): Promise<Instructor> => {
    const requestData: AssignStaffRequest = { userId };
    const response = await apiClient.put<Instructor>(
      `${DEPARTMENTS}/${departmentId}/assign-staff`,
      requestData
    );
    return response.data;
  },
};
