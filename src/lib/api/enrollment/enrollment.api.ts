import apiClient from "@/lib/api/client"; 
import API_CONFIG from "@/lib/api/config";
import { BulkEnrollmentRequest, MessageResponse } from "./enrollment.types";

export const enrollmentApi = {
  bulkEnroll: async (data: BulkEnrollmentRequest): Promise<MessageResponse> => {
    const response = await apiClient.post<MessageResponse>(
      `${API_CONFIG.ENDPOINTS.ENROLLMENTS}/bulk`, 
      data
    );
    return response.data;
  },
};