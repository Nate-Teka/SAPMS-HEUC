import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner"; // <--- Ensure this is imported
import { enrollmentApi } from "./enrollment.api";
import { BulkEnrollmentRequest } from "./enrollment.types";

export const useBulkEnroll = (onSuccess?: () => void) => {
  return useMutation({
    mutationFn: (data: BulkEnrollmentRequest) => enrollmentApi.bulkEnroll(data),
    
    onSuccess: (data) => {
      toast.success("Enrollment Successful", {
        description: data.message, 
        duration: 5000,
      });
      if (onSuccess) onSuccess();
    },

    onError: (error: any) => {
      toast.error("Enrollment Failed", {
        description: error.response?.data?.message || "Could not process enrollment.",
      });
    },
  });
};