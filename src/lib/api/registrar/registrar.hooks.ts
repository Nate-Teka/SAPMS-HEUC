import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import apiClient from "../client";
import { toast } from "sonner";
import {
  importSchedule,
  enrollStudent,
  searchStudents,
  searchCourseOfferings,
  registrarApi,
} from "./registrar.api";
import { EnrollStudentRequest, RegistrarDashboardStats} from "./registrar.types";

export const useSearchStudents = (query: string) => {
  return useQuery({
    queryKey: ["searchStudents", query],
    queryFn: () => searchStudents(query),
    enabled: !!query, 
    staleTime: 1000 * 60,
  });
};

export const useGetRegistrarStats = () => {
  return useQuery<RegistrarDashboardStats>({
    queryKey: ["registrar", "dashboardStats"],
    queryFn: registrarApi.getDashboardStats,
    refetchInterval: 60 * 1000, 
  });
};

export const useSearchCourseOfferings = (
  semesterId: number,
  query: string
) => {
  return useQuery({
    queryKey: ["searchCourseOfferings", semesterId, query],
    queryFn: () => searchCourseOfferings(semesterId, query),
    enabled: !!semesterId && !!query, // only depends on params now
  });
};

export const useImportSchedule = () => {
  return useMutation({
    mutationFn: (file: File) => importSchedule(file),
    onSuccess: (data) => {
      toast.success("Import Successful", {
        description: `Created ${data.offeringsCreated} offerings and ${data.scheduleSlotsAdded} schedule slots.`,
      });
    },
    onError: (error: any) => {
      const errorMsg =
        error.response?.data?.message || "An unknown error occurred.";
      console.error("Import Failed:", errorMsg, error);
      toast.error("Import Failed", {
        description: errorMsg,
      });
    },
  });
};

export const useEnrollStudent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: EnrollStudentRequest) => enrollStudent(data),
    onSuccess: (data) => {
      toast.success("Enrollment Successful", {
        description: `Student enrolled in ${data.courseCode} (${data.sectionName}).`,
      });
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      queryClient.invalidateQueries({
        queryKey: ["gradebook", data.courseOfferingId],
      });
    },
    onError: (error: any) => {
      const errorMsg =
        error.response?.data?.message || "An unknown error occurred.";
      console.error("Enrollment Failed:", errorMsg, error);
      toast.error("Enrollment Failed", {
        description: errorMsg,
      });
    },
  });
};

