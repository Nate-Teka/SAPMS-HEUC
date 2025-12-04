import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { programApi } from "./program.api";
import { ProgramRequest } from "./program.types";
import { toast } from "sonner";

// Hook to get all programs (matches your useGetDepartments)
export const useGetPrograms = () => {
  return useQuery({
    queryKey: ["programs"],
    queryFn: programApi.getAllPrograms,
  });
};

// Hook to get programs for a specific department
export const useGetDepartmentPrograms = (departmentId: number) => {
  return useQuery({
    queryKey: ["programs", "department", departmentId],
    queryFn: () => programApi.getProgramsByDepartment(departmentId),
    enabled: !!departmentId,
  });
};

// Hook to create a new program (matches your useCreateDepartment)
export const useCreateProgram = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: programApi.createProgram,
    onSuccess: (data) => { // <-- This is the corrected line
      queryClient.invalidateQueries({ queryKey: ["programs"] });
      // Also refetch departments, in case your dept page shows program counts
      queryClient.invalidateQueries({ queryKey: ["departments"] }); 
      toast.success("Program Created", {
         description: `Program "${data.name}" has been successfully created.`
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to create program.");
    },
  });
};

// Hook to update an existing program
export const useUpdateProgram = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ProgramRequest }) =>
      programApi.updateProgram(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["programs"] });
      queryClient.setQueryData(["programs", data.id], data); // Instantly update
      toast.success("Program updated successfully!");
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update program.");
    },
  });
};

// Hook to delete a program
export const useDeleteProgram = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: programApi.deleteProgram,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["programs"] });
      toast.success("Program deleted successfully!");
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to delete program.");
    },
  });
};