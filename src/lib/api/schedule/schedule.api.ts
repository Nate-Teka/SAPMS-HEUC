import apiClient from "@/lib/api/client";
import API_CONFIG from "@/lib/api/config";
import { ScheduleEvent } from "./schedule.types";

export const scheduleApi = {
  getInstructorSchedule: async (): Promise<ScheduleEvent[]> => {
    const { data } = await apiClient.get<ScheduleEvent[]>(
      `${API_CONFIG.ENDPOINTS.SCHEDULE}/instructor`
    );
    return data;
  },
};