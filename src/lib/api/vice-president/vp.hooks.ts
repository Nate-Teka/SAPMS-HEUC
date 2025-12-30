import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api/client";
import { RetentionDashboardData } from "./vp.types";
import { InstructorAttendanceDashboard } from "./vp.types"; // You'll define this type based on the JSON

const getRetentionStats = async (): Promise<RetentionDashboardData> => {
  const { data } = await apiClient.get<RetentionDashboardData>("/api/analytics/retention");
  return data;
};

export const useGetRetentionStats = () => {
  return useQuery({
    queryKey: ["vp", "retention-stats"],
    queryFn: getRetentionStats,
  });
};

const getInstructorAttendanceStats = async (): Promise<InstructorAttendanceDashboard> => {
  const { data } = await apiClient.get<InstructorAttendanceDashboard>("/api/analytics/instructor-attendance");
  return data;
};

export const useGetInstructorAttendanceStats = () => {
  return useQuery({
    queryKey: ["vp", "instructor-attendance"],
    queryFn: getInstructorAttendanceStats,
  });
};