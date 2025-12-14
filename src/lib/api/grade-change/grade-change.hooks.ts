import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { gradeChangeApi } from "./grade-change.api";
import { toast } from "sonner";

export const useGetPendingRequests = () => {
  return useQuery({
    queryKey: ["grade-change-requests", "pending"],
    queryFn: gradeChangeApi.getPendingRequests,
  });
};

export const useApproveGradeChange = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, comment }: { id: number; comment?: string }) =>
      gradeChangeApi.approveRequest(id, comment),
    onSuccess: () => {
      toast.success("Request Approved", {
        description: "Grade updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["grade-change-requests"] });
    },
    onError: (err: any) => {
      toast.error("Failed to approve", {
        description: err.response?.data?.message,
      });
    },
  });
};

export const useRejectGradeChange = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, comment }: { id: number; comment: string }) =>
      gradeChangeApi.rejectRequest(id, comment),
    onSuccess: () => {
      toast.success("Request Rejected");
      queryClient.invalidateQueries({ queryKey: ["grade-change-requests"] });
    },
    onError: (err: any) => {
      toast.error("Failed to reject", {
        description: err.response?.data?.message,
      });
    },
  });
};
