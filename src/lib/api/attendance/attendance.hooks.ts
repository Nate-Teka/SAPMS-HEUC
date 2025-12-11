import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api/client";
import { AttendanceSheet, SaveAttendanceRequest } from "./attendance.types";
import { toast } from "sonner";

const BASE_URL = "/api/attendance";

const attendanceApi = {
  getSheet: async (offeringId: number, date: string) => {
    const response = await apiClient.get<AttendanceSheet>(
      `${BASE_URL}/${offeringId}?date=${date}`
    );
    return response.data;
  },

  save: async (data: SaveAttendanceRequest) => {
    await apiClient.post(`${BASE_URL}/save`, data);
  },
};

export const useGetAttendanceSheet = (offeringId: number, date: string) => {
  return useQuery({
    queryKey: ["attendance", offeringId, date],
    queryFn: () => attendanceApi.getSheet(offeringId, date),
    enabled: !!offeringId && !!date,
  });
};

export const useSaveAttendance = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: attendanceApi.save,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      toast.success("Attendance Saved Successfully");
      if (onSuccess) onSuccess();
    },
    onError: (error: any) => {
      toast.error("Failed to save attendance", {
        description: error.response?.data?.message || "An error occurred.",
      });
    },
  });
};