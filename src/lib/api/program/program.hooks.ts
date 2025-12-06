import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { programApi } from "./program.api";
import { ProgramRequest } from "./program.types";
import { toast } from "sonner";

export const useGetPrograms = () => {
  return useQuery({
    queryKey: ["programs"],
    queryFn: programApi.getAllPrograms,
  });
};

export const useGetMyDepartmentPrograms = () => {
  return useQuery({
    queryKey: ["my-programs"],
    queryFn: programApi.getMyDepartmentPrograms,
  });
};

export const useGetDepartmentPrograms = (departmentId: number) => {
  return useQuery({
    queryKey: ["programs", "department", departmentId],
    queryFn: () => programApi.getProgramsByDepartment(departmentId),
    enabled: !!departmentId,
  });
};

export const useCreateProgram = (options?: { onSuccess?: () => void }) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: programApi.createProgram,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["programs"] });
      queryClient.invalidateQueries({ queryKey: ["my-programs"] });

      toast.success("Program Created", {
        description: `Program "${data.name}" has been successfully created.`,
      });
      options?.onSuccess?.();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to create program.");
    },
  });
};

export const useUpdateProgram = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ProgramRequest }) =>
      programApi.updateProgram(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["programs"] });
      queryClient.setQueryData(["programs", data.id], data);
      toast.success("Program updated successfully!");
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update program.");
    },
  });
};

export const useDeleteProgram = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: programApi.deleteProgram,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-programs"] });
      queryClient.invalidateQueries({ queryKey: ["programs"] });

      toast.success("Program Deleted", {
        description: "The program has been archived.",
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to delete program.");
    },
  });
};
