import { useMutation, useQuery, useQueryClient, UseQueryOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createDepartment,
  getDepartments,
  deleteDepartment,
  assignDepartmentHead,
  getUnassignedHeads,
  getUnassignedInstructors,
  getAverageGPA,
  getGPATrends,
} from "./department.api"; 
import { Department, DepartmentRequest } from "./department.types";


export const useCreateDepartment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: DepartmentRequest) => createDepartment(data),
    onSuccess: (dept) => {
      toast.success("Department Created", {
        description: `Department "${dept.name}" has been added.`,
      });
      queryClient.invalidateQueries({ queryKey: ["departments"] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to create department.");
    },
  });
};

export const useGetDepartments = () => {
  return useQuery<Department[]>({
    queryKey: ["departments"],
    queryFn: getDepartments,
  });
};

// This hook is correct
export const useDeleteDepartment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteDepartment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      toast.success("Department deleted.");
    },
  });
};

// This hook is correct
export const useAssignDepartmentHead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ departmentId, userId }: { departmentId: number; userId: number }) =>
      assignDepartmentHead(departmentId, userId),
    onSuccess: (user: any) => { // Use 'any' or your SimpleUser type
      toast.success("Department Head Assigned", {
        description: `${user.firstName} ${user.lastName} is now the head.`,
      });
      queryClient.invalidateQueries({ queryKey: ["departments"] });
    },
    onError: () => {
      toast.error("Failed to assign head", {
        description: "Please try again later.",
      });
    },
  });
};

// This hook is correct
export const useGetUnassignedHeads = () => {
  return useQuery({
    queryKey: ["unassigned-heads"],
    queryFn: getUnassignedHeads,
  });
};

// This hook is correct
export const useGetUnassignedInstructors = () => {
  return useQuery({
    queryKey: ["unassigned-instructors"],
    queryFn: getUnassignedInstructors,
  });
};


export type AverageGPA = {
  departmentId: number;
  departmentName: string;
  averageGpa: number;
};
export type GpaTrends = {
  semester: number;
  department: string;
  gpa: number;
  enrolledStudents: number;
  currentGpa: number;
  semesterChange: number;
  status: string;
};

export const useGetAverageGPA = () => {
  return useQuery<AverageGPA[], Error>({
    queryKey: ["average-gpa"],
    queryFn: async () => {
      try {
        return await getAverageGPA();
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Failed to fetch average GPA.";
        toast.error(message);
        throw err;
      }
    },
  });
};
export const useGPATrends = () => {
  return useQuery<GpaTrends[], Error>({
    queryKey: ["gpaTrends"],
    queryFn: async () => {
      try {
        return await getGPATrends();
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Failed to fetch GPA trends.";
        toast.error(message);
        throw err;
      }
    },
  });
};

