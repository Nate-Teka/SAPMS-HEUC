import apiClient from "../client";
import API_CONFIG from "../config";
import { Program, ProgramRequest } from "./program.types";

// Get the endpoint from your config
const { PROGRAMS, DEPARTMENTS } = API_CONFIG.ENDPOINTS;

export const programApi = {
  // GET /api/programs
  getAllPrograms: async (): Promise<Program[]> => {
    const response = await apiClient.get<Program[]>(PROGRAMS);
    return response.data;
  },

  getMyDepartmentPrograms: async (): Promise<Program[]> => {
    const response = await apiClient.get<Program[]>(`${API_CONFIG.ENDPOINTS.PROGRAMS}/my-department`);
    return response.data;
  },

  // GET /api/programs/{id}
  getProgramById: async (id: number): Promise<Program> => {
    const response = await apiClient.get<Program>(`${PROGRAMS}/${id}`);
    return response.data;
  },

  // POST /api/programs
  createProgram: async (data: ProgramRequest): Promise<Program> => {
    const response = await apiClient.post<Program>(PROGRAMS, data);
    return response.data;
  },

  // PUT /api/programs/{id}
  updateProgram: async (id: number, data: ProgramRequest): Promise<Program> => {
    const response = await apiClient.put<Program>(`${PROGRAMS}/${id}`, data);
    return response.data;
  },

  // DELETE /api/programs/{id}
  deleteProgram: async (id: number): Promise<void> => {
    await apiClient.delete(`${PROGRAMS}/${id}`);
  },

  // This hook was probably in your old department.hooks.ts, it belongs here.
  // Assuming the endpoint is GET /api/departments/{id}/programs
  getProgramsByDepartment: async (departmentId: number): Promise<Program[]> => {
    const response = await apiClient.get<Program[]>(`${DEPARTMENTS}/${departmentId}/programs`);
    return response.data;
  },
};