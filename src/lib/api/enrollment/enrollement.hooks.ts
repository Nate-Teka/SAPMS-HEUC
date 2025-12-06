import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { enrollmentApi } from "./enrollment.api";
import { BulkEnrollmentRequest } from "./enrollment.types";

export const useBulkEnroll = (onSuccess?: () => void) => {
  return useMutation({
    mutationFn: (data: BulkEnrollmentRequest) => enrollmentApi.bulkEnroll(data),
    onSuccess: (data) => {
      toast.success("Enrollment Successful", {
        description: data.message, 
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error("Enrollment Failed", {
        description: error.response?.data?.message || "Could not process enrollment.",
      });
    },
  });
};