import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api/client";
import { GradebookData, SaveScoreRequest } from "./gradebook.types";
import { toast } from "sonner";

const BASE_URL = "/api/gradebook";

export const useGetGradebook = (offeringId: number) => {
  return useQuery({
    queryKey: ["gradebook", offeringId],
    queryFn: async () => {
      const res = await apiClient.get<GradebookData>(`${BASE_URL}/${offeringId}`);
      return res.data;
    },
    enabled: !!offeringId,
  });
};

export const useSaveScore = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: SaveScoreRequest) => {
      await apiClient.post(`${BASE_URL}/score`, data);
    },
    onError: (error: any) => {
      toast.error("Failed to save grade", {
        description: error.response?.data?.message || "Please try again.",
      });
    },
  });
};