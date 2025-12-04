import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createCourse, getCoursesByDepartment } from "./course.api";
import { CreateCourseRequest } from "./course.types";

// This hook was in your old department.hooks.ts
export const useGetDepartmentCourses = (departmentId: number) => {
  return useQuery({
    queryKey: ["courses", "department", departmentId],
    queryFn: () => getCoursesByDepartment(departmentId),
    enabled: !!departmentId,
  });
};

// This hook was in your old department.hooks.ts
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