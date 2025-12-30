import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getGradingScales, updateGradingScale } from "./grading.api";
import { GradingScaleRequest } from "./grading.types";

export const useGetGradingScales = () => {
  return useQuery({
    queryKey: ["grading-scales"],
    queryFn: getGradingScales,
  });
};

export const useUpdateGradingScale = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: GradingScaleRequest }) =>
      updateGradingScale(id, data),
    onSuccess: () => {
      toast.success("Grading scale updated successfully");
      queryClient.invalidateQueries({ queryKey: ["grading-scales"] });
    },
    onError: (error: any) => {
      toast.error("Failed to update grading scale", {
        description: error.response?.data?.message || "An unknown error occurred",
      });
    },
  });
};