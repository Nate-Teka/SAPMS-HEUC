import {useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { instructorApi } from "./instructor.api";
import { toast } from "sonner";

export const useGetInstructorsByDepartment = (departmentId: number) => {
  return useQuery({
    queryKey: ["instructors", "department", departmentId],
    queryFn: () => instructorApi.getInstructorsByDepartment(departmentId),
    enabled: !!departmentId,
  });
};

export const useGetUnassignedInstructors = () => {
  return useQuery({
    queryKey: ["instructors", "unassigned"],
    queryFn: instructorApi.getUnassignedInstructors,
  });
};

export const useAssignStaff = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: instructorApi.assignStaffToDepartment,
    onSuccess: (data) => {
      // Refetch both lists
      queryClient.invalidateQueries({ queryKey: ["instructors"] });
      toast.success("Staff Assigned", {
        description: `${data.firstName} ${data.lastName} has been assigned to the department.`,
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error("Assignment Failed", {
        description: error.response?.data?.message || "An unknown error occurred.",
      });
    },
  });
};

export const useGetInstructorCourses = () => {
  return useQuery({
    queryKey: ["instructor", "my-courses"],
    queryFn: instructorApi.getMyCourses,
    
    staleTime: 1000 * 60 * 5, 
  });
};

export const useGetClassList = (offeringId: number) => {
  return useQuery({
    queryKey: ["instructor", "course", offeringId, "students"],
    queryFn: () => instructorApi.getClassList(offeringId),
    enabled: !!offeringId, 
  });
};

export const useSubmitFinalGrades = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: instructorApi.submitFinalGrades,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["instructor-courses"] });
    },
  });
};

export const useGetInstructorStats = () => {
  return useQuery({
    queryKey: ["instructor", "stats"],
    queryFn: instructorApi.getDashboardStats,
  });
};