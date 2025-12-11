import { useQuery } from "@tanstack/react-query";
import { scheduleApi } from "./schedule.api";

export const useGetInstructorSchedule = () => {
  return useQuery({
    queryKey: ["instructor-schedule"],
    queryFn: scheduleApi.getInstructorSchedule,
  });
};