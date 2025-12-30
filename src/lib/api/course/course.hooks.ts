import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { courseApi } from "./course.api";
import { CreateCourseRequest } from "./course.types";

export const useGetDepartmentCourses = (departmentId: number, page: number = 0, size: number = 50) => {
  return useQuery({
   
    queryKey: ["department-courses", departmentId, page, size],
    
    queryFn: () => courseApi.getCoursesByDepartment(departmentId, page, size),
    
    enabled: !!departmentId,

    placeholderData: keepPreviousData, 
  });
};

export const useCreateCourse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCourseRequest) => courseApi.createCourse(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["department-courses"] });
    },
  });
};