import { useMutation, useQuery, useQueryClient, UseQueryOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createDepartment,
  getDepartments,
  deleteDepartment,
  assignDepartmentHead,
  getUnassignedHeads,
  getUnassignedInstructors,
  getDepartmentCourses,
  getMyDepartment,
  updateDepartment,
  getDashboardStats,
  getInstructorAttendanceReport,
  getStudentAttendanceReport,
  getAverageGPA,
  getGPATrends,
} from "./department.api";
import {
  Department,
  DepartmentRequest,
  DeptCourse,
  DashboardStats,
} from "./department.types";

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
      toast.error(
        error.response?.data?.message || "Failed to create department."
      );
    },
  });
};

export const useUpdateDepartment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Department> }) =>
      updateDepartment(id, data),
    onSuccess: () => {
      toast.success("Department Updated", {
        description: "Your department details have been saved.",
      });
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      queryClient.invalidateQueries({ queryKey: ["my-department"] });
    },
    onError: (error: any) => {
      toast.error("Update Failed", {
        description:
          error.response?.data?.message || "Could not update details.",
      });
    },
  });
};

export const useGetMyDepartment = () => {
  return useQuery<Department>({
    queryKey: ["my-department"],
    queryFn: getMyDepartment,
  });
};

export const useGetDashboardStats = () => {
  return useQuery<DashboardStats>({
    queryKey: ["department-dashboard-stats"],
    queryFn: getDashboardStats,
  });
};

export const useGetDepartments = () => {
  return useQuery<Department[]>({
    queryKey: ["departments"],
    queryFn: getDepartments,
  });
};

export const useGetDepartmentCourses = (search: string) => {
  return useQuery<DeptCourse[]>({
    queryKey: ["department-courses", search],
    queryFn: () => getDepartmentCourses(search),
  });
};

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

export const useAssignDepartmentHead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      departmentId,
      userId,
    }: {
      departmentId: number;
      userId: number;
    }) => assignDepartmentHead(departmentId, userId),
    onSuccess: (user: any) => {
      toast.success("Department Head Assigned", {
        description: `${user.firstName} ${user.middleName} ${user.lastName} is now the head.`,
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

export const useGetUnassignedHeads = () => {
  return useQuery({
    queryKey: ["unassigned-heads"],
    queryFn: getUnassignedHeads,
  });
};

export const useGetUnassignedInstructors = () => {
  return useQuery({
    queryKey: ["unassigned-instructors"],
    queryFn: getUnassignedInstructors,
  });
};

export const useGetInstructorAttendanceReport = () => {
  return useQuery({
    queryKey: ["dept-attendance-instructors"],
    queryFn: getInstructorAttendanceReport,
  });
};

export const useGetStudentAttendanceReport = () => {
  return useQuery({
    queryKey: ["dept-attendance-students"],
    queryFn: getStudentAttendanceReport,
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

