import apiClient from "../client";
import API_CONFIG from "../config";
import { AcademicSemester, AcademicSemesterPayload } from "./academic-semester.types";

const { ACADEMIC_SEMESTERS } = API_CONFIG.ENDPOINTS;

export const academicSemesterApi = {
  getAllSemesters: async (): Promise<AcademicSemester[]> => {
    const response = await apiClient.get<AcademicSemester[]>(ACADEMIC_SEMESTERS);
    return response.data;
  },
  createSemester: async (payload: AcademicSemesterPayload) => {
    const response = await apiClient.post<AcademicSemester>(ACADEMIC_SEMESTERS, payload);
    return response.data;
  },
  updateSemester: async (id: number, payload: AcademicSemesterPayload) => {
    const response = await apiClient.put<AcademicSemester>(`${ACADEMIC_SEMESTERS}/${id}`, payload);
    return response.data;
  },
  setCurrentSemester: async (id: number) => {
    const response = await apiClient.put<AcademicSemester>(`${ACADEMIC_SEMESTERS}/${id}/set-current`);
    return response.data;
  },
  deleteSemester: async (id: number) => {
    await apiClient.delete(`${ACADEMIC_SEMESTERS}/${id}`);
  },
};