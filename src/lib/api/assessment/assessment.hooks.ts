import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api/client";
import { AssessmentRequest, AssessmentResponse } from "./assessment.types";
import { toast } from "sonner";

const BASE_URL = "/api/assessments";

const assessmentApi = {
  
  getByOffering: async (offeringId: number) => {
    const response = await apiClient.get<{ content: AssessmentResponse[] }>(
      `${BASE_URL}/by-offering/${offeringId}`
    );
    return response.data.content; 
  },

  create: async (data: AssessmentRequest) => {
    const response = await apiClient.post<AssessmentResponse>(BASE_URL, data);
    return response.data;
  },

  delete: async (id: number) => {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};

export const useGetOfferingAssessments = (offeringId: number) => {
  return useQuery({
    queryKey: ["assessments", "offering", offeringId],
    queryFn: () => assessmentApi.getByOffering(offeringId),
    enabled: !!offeringId,
  });
};

export const useCreateAssessment = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: assessmentApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assessments"] });
      toast.success("Assessment Created");
      if (onSuccess) onSuccess();
    },
    onError: (error: any) => {
      toast.error("Error", {
        description: error.response?.data?.message || "Failed to create assessment",
      });
    },
  });
};

export const useDeleteAssessment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: assessmentApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assessments"] });
      toast.success("Assessment Deleted");
    },
    onError: (error: any) => {
      toast.error("Error", {
        description: error.response?.data?.message || "Failed to delete assessment",
      });
    },
  });
};