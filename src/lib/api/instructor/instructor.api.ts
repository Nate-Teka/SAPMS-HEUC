import apiClient from "../client";
import API_CONFIG from "../config";
import { Instructor, AssignStaffRequest, InstructorCourse, 
  EnrolledStudent } from "./instructor.types";

const { DEPARTMENTS, INSTRUCTOR } = API_CONFIG.ENDPOINTS;

export const instructorApi = {
  getInstructorsByDepartment: async (
    departmentId: number
  ): Promise<Instructor[]> => {
    const response = await apiClient.get<Instructor[]>(
      `${DEPARTMENTS}/${departmentId}/instructors`
    );
    return response.data;
  },
  getUnassignedInstructors: async (): Promise<Instructor[]> => {
    const response = await apiClient.get<Instructor[]>(
      `${DEPARTMENTS}/unassigned-instructors`
    );
    return response.data;
  },
  assignStaffToDepartment: async ({
    departmentId,
    userId,
  }: {
    departmentId: number;
    userId: number;
  }): Promise<Instructor> => {
    const requestData: AssignStaffRequest = { userId };
    const response = await apiClient.put<Instructor>(
      `${DEPARTMENTS}/${departmentId}/assign-staff`,
      requestData
    );
    return response.data;
  },

  getMyCourses: async (): Promise<InstructorCourse[]> => {
    // Uses API_CONFIG.ENDPOINTS.INSTRUCTOR
    const response = await apiClient.get<InstructorCourse[]>(
      `${INSTRUCTOR}/courses`
    );
    return response.data;
  },

  getClassList: async (offeringId: number): Promise<EnrolledStudent[]> => {
    // Uses API_CONFIG.ENDPOINTS.INSTRUCTOR
    const response = await apiClient.get<EnrolledStudent[]>(
      `${INSTRUCTOR}/courses/${offeringId}/students`
    );
    return response.data;
  },

  getDashboardStats: async (): Promise<any> => {
    const response = await apiClient.get(`${INSTRUCTOR}/dashboard/stats`);
    return response.data;
  },

  downloadGradeReport: async (courseId: number): Promise<void> => {
    try {
      const response = await apiClient.get(
        `${INSTRUCTOR}/courses/${courseId}/grades/download`,
        { responseType: "blob" }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Grade_Report.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      console.error("Failed to download report", e);
    }
  },

  submitFinalGrades: async (courseId: number): Promise<void> => {
    await apiClient.post(
      `${INSTRUCTOR}/courses/${courseId}/grades/submit`
    );
  },
};
