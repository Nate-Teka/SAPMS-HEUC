import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { courseOfferingApi } from "./courseOffering.api";
import {
  CourseOfferingRequest,
  UpdateScheduleRequest,
  BulkCourseOfferingRequest,
  CopySemesterRequest,
} from "./courseOffering.types";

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

export const useCopySemesterOfferings = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CopySemesterRequest) =>
      courseOfferingApi.copySemesterOfferings(data),
    onSuccess: (message) => {
      queryClient.invalidateQueries({ queryKey: ["courseOfferings"] });
      toast.success("Semester Copy Successful", {
        description: message, 
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error("Copy Failed", {
        description:
          error.response?.data?.message || "Could not copy offerings.",
      });
    },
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
        description:
          error.response?.data?.message || "An unexpected error occurred.",
      });
    },
  });
};

export const useGetOfferingsByCourseAndSemester = (
  semesterId: number,
  courseId: number | null
) => {
  return useQuery({
    queryKey: ["courseOfferings", "details", semesterId, courseId],
    queryFn: () =>
      courseOfferingApi.getOfferingsByCourseAndSemester(semesterId, courseId!),
    enabled: !!semesterId && !!courseId,
  });
};

export const useBulkUpdateCourseOffering = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: BulkCourseOfferingRequest) =>
      courseOfferingApi.bulkUpdateOfferings(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["courseOfferings"] });
      toast.success("Offerings Updated", {
        description: `Successfully updated assignments for the course.`,
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error("Update Failed", {
        description:
          error.response?.data?.message || "Could not update offerings.",
      });
    },
  });
};

export const useUpdateCourseOffering = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CourseOfferingRequest }) =>
      courseOfferingApi.updateOffering(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courseOfferings"] });
      toast.success("Offering Updated", {
        description: "Course details have been successfully updated.",
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error("Update Failed", {
        description:
          error.response?.data?.message || "Could not update the offering.",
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
