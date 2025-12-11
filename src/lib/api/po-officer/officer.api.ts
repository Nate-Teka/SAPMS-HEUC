import apiClient from "../client";
import API_CONFIG from "../config";
import { InstructorClass } from "./officer.type";

const { PROGRAMOFFICER } = API_CONFIG.ENDPOINTS;

export const programOfficerApi = {
  getTodaysClasses: async (): Promise<InstructorClass[]> => {
    const { data } = await apiClient.get<InstructorClass[]>(
      `${PROGRAMOFFICER}/classes/today`
    );
    return data;
  },

  markInstructor: async (payload: { courseOfferingId: number; status: string }): Promise<void> => {
    await apiClient.post(`${PROGRAMOFFICER}/attendance`, payload);
  },
};