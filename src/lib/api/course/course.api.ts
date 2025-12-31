import apiClient from "../client";
import API_CONFIG from "../config";
import { Course, CreateCourseRequest, PagedCourses } from "./course.types";

const { COURSES } = API_CONFIG.ENDPOINTS;

export const courseApi = {
  createCourse: async (courseData: CreateCourseRequest): Promise<Course> => {
    const response = await apiClient.post<Course>(COURSES, courseData);
    return response.data;
  },

  getCoursesByDepartment: async (
    departmentId: number,
    page: number = 0,
    size: number = 10
  ): Promise<PagedCourses> => {
    const response = await apiClient.get<PagedCourses>(
      `${COURSES}/by-department/${departmentId}`,
      {
        params: {
          page,
          size,
        },
      }
    );
    return response.data;
  },
};