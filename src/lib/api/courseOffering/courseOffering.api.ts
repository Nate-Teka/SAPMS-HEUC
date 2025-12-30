import apiClient from "../client";
import API_CONFIG from "../config";
import {
  CourseOfferingRequest,
  CourseOfferingResponse,
  UpdateScheduleRequest,
  BulkCourseOfferingRequest,
  CopySemesterRequest,
} from "./courseOffering.types";

const { COURSE_OFFERINGS } = API_CONFIG.ENDPOINTS;

export const courseOfferingApi = {
  getOfferingsBySemester: async (
    semesterId: number
  ): Promise<CourseOfferingResponse[]> => {
    const response = await apiClient.get<CourseOfferingResponse[]>(
      `${COURSE_OFFERINGS}/by-semester/${semesterId}`
    );
    return response.data;
  },

  createBulkOfferings: async (
    data: BulkCourseOfferingRequest
  ): Promise<CourseOfferingResponse[]> => {
    const response = await apiClient.post<CourseOfferingResponse[]>(
      `${COURSE_OFFERINGS}/bulk-create`,
      data
    );
    return response.data;
  },

  getOfferingsByCourseAndSemester: async (
    semesterId: number,
    courseId: number
  ): Promise<CourseOfferingResponse[]> => {
    
    const response = await apiClient.get<CourseOfferingResponse[]>(
      `${COURSE_OFFERINGS}`, 
      { params: { academicSemesterId: semesterId, courseId } }
    );
    return response.data; 
  },

  bulkUpdateOfferings: async (
    data: BulkCourseOfferingRequest
  ): Promise<CourseOfferingResponse[]> => {
    const response = await apiClient.put<CourseOfferingResponse[]>(
      `${COURSE_OFFERINGS}/bulk`,
      data
    );
    return response.data;
  },

  updateOffering: async (
    id: number,
    data: CourseOfferingRequest
  ): Promise<CourseOfferingResponse> => {
    const response = await apiClient.put<CourseOfferingResponse>(
      `${COURSE_OFFERINGS}/${id}`,
      data
    );
    return response.data;
  },

  createOffering: async (
    data: CourseOfferingRequest
  ): Promise<CourseOfferingResponse> => {
    const response = await apiClient.post<CourseOfferingResponse>(
      COURSE_OFFERINGS,
      data
    );
    return response.data;
  },

  copySemesterOfferings: async (
    data: CopySemesterRequest
  ): Promise<string> => {
    const response = await apiClient.post(
      `${COURSE_OFFERINGS}/copy-semester`,
      null,
      { 
        params: {
          sourceSemesterId: data.sourceSemesterId,
          targetSemesterId: data.targetSemesterId
        } 
      }
    );
    return response.data;
  },

  updateSchedule: async (
    offeringId: number,
    data: UpdateScheduleRequest
  ): Promise<CourseOfferingResponse> => {
    const response = await apiClient.put<CourseOfferingResponse>(
      `${COURSE_OFFERINGS}/${offeringId}/schedule`,
      data
    );
    return response.data;
  },
};
