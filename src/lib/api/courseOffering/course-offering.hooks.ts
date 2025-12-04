import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { courseOfferingApi } from "./courseOffering.api";
import { CourseOfferingRequest } from "./courseOffering.types";

// Hook to GET the table data
export const useGetOfferingsBySemester = (semesterId: number) => {
  return useQuery({
    queryKey: ["courseOfferings", "semester", semesterId],
    queryFn: () => courseOfferingApi.getOfferingsBySemester(semesterId),
    enabled: !!semesterId,
  });
};

// Hook to POST the new offering
export const useCreateCourseOffering = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CourseOfferingRequest) =>
      courseOfferingApi.createOffering(data),
    onSuccess: (data) => {
      // Invalidate all offerings queries
      queryClient.invalidateQueries({ queryKey: ["courseOfferings"] });
      toast.success("Course Offering Created", {
        description: `Course "${data.courseTitle}" has been scheduled.`,
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error("Failed to create offering", {
        description: error.response?.data?.message || "An unknown error occurred.",
      });
    },
  });
};