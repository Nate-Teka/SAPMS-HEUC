import apiClient from "../client";
import API_CONFIG from "../config";
import { Course, CreateCourseRequest, PagedCourses } from "./course.types";

const { COURSES, DEPARTMENTS } = API_CONFIG.ENDPOINTS;

// This function was in your old department.api.ts
export const createCourse = async (courseData: CreateCourseRequest): Promise<Course> => {
  const response = await apiClient.post<Course>(COURSES, courseData);
  return response.data;
};

// This function was in your old department.api.ts
export const getCoursesByDepartment = async (
  departmentId: number
): Promise<PagedCourses> => {
  const response = await apiClient.get<PagedCourses>(
    `${COURSES}/by-department/${departmentId}?page=0&size=20`
  );
  return response.data;
};