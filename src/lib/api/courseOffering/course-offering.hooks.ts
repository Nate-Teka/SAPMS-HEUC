import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { courseOfferingApi } from "./courseOffering.api";
import { CourseOfferingRequest, UpdateScheduleRequest, BulkCourseOfferingRequest } from "./courseOffering.types";

const getErrorMessage = (error: any) => {
  if (typeof error.response?.data === "string") {
    return error.response.data;
  }
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  return "An unexpected error occurred.";
};

export const useGetOfferingsBySemester = (semesterId: number) => {
  return useQuery({
    queryKey: ["courseOfferings", "semester", semesterId],
    queryFn: () => courseOfferingApi.getOfferingsBySemester(semesterId),
    enabled: !!semesterId,
  });
};

export const useCreateCourseOffering = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CourseOfferingRequest) =>
      courseOfferingApi.createOffering(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["courseOfferings"] });
      toast.success("Course Offering Created", {
        description: `Course "${data.courseTitle}" has been scheduled.`,
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error("Failed to create offering", {
        description: getErrorMessage(error),
      });
    },
  });
};

export const useCreateBulkCourseOffering = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: BulkCourseOfferingRequest) =>
      courseOfferingApi.createBulkOfferings(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["courseOfferings"] });
      toast.success("Offerings Created", {
        description: `Successfully created ${data.length} course offerings.`,
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error("Failed to create offerings", {
        description: error.response?.data?.message || "An unexpected error occurred.",
      });
    },
  });
};

export const useUpdateSchedule = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateScheduleRequest }) =>
      courseOfferingApi.updateSchedule(id, data),
    
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courseOfferings"] });
      
      toast.success("Schedule Updated Successfully");
      
      if (onSuccess) onSuccess();
    },

    onError: (error: any) => {
      const message = getErrorMessage(error);
      
      toast.error("Scheduling Failed", {
        description: message,
        duration: 5000, 
      });
    },
  });
};