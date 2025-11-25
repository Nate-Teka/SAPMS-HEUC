import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createDepartment,
  getCoursesByDepartment,
  getProgramsByDepartment,
  createCourse,
  getDepartments,
  deleteDepartment,
  assignDepartmentHead,
  getUnassignedHeads,
  Department,
} from "./department.api";
import { CreateCourseRequest } from "./department.types";

export const useCreateDepartment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string }) => createDepartment(data),
    onSuccess: (dept) => {
      toast.success("Department Created", {
        description: `Department "${dept.name}" has been added.`,
      });
      queryClient.invalidateQueries({ queryKey: ["departments"] });
    },
  });
};

export const useGetDepartments = () => {
  return useQuery<Department[]>({
    queryKey: ["departments"],
    queryFn: getDepartments,
  });
};


export const useDeleteDepartment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteDepartment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
    },
  });
};

export const useAssignDepartmentHead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ departmentId, userId }: { departmentId: number; userId: number }) =>
      assignDepartmentHead(departmentId, userId),
    onSuccess: (user) => {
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

export const useGetUnassignedHeads = () => {
  return useQuery({
    queryKey: ["unassigned-heads"],
    queryFn: getUnassignedHeads,
  });
};


export const useGetDepartmentCourses = (departmentId: number) => {
  return useQuery({
    queryKey: ["courses", "department", departmentId],
    queryFn: () => getCoursesByDepartment(departmentId),
    enabled: !!departmentId, // only depends on departmentId now
  });
};

export const useGetDepartmentPrograms = (departmentId: number) => {
  return useQuery({
    queryKey: ["programs", "department", departmentId],
    queryFn: () => getProgramsByDepartment(departmentId),
    enabled: !!departmentId, // only depends on departmentId now
  });
};

export const useCreateCourse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (courseData: CreateCourseRequest) => createCourse(courseData),
    onSuccess: (data) => {
      toast.success("Course Created", {
        description: `Course "${data.title}" (${data.courseCode}) has been added.`,
      });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
    onError: (error: any) => {
      const errorMsg =
        error.response?.data?.message || "An unknown error occurred.";
      toast.error("Failed to Create Course", {
        description: errorMsg,
      });
    },
  });
};