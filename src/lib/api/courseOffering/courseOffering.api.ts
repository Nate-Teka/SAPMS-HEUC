import apiClient from "../client";
import API_CONFIG from "../config";
import {
  CourseOfferingRequest,
  CourseOfferingResponse
} from "./courseOffering.types";

const { COURSE_OFFERINGS } = API_CONFIG.ENDPOINTS;

export const courseOfferingApi = {
  // GET /api/course-offerings/by-semester/{semesterId}
  getOfferingsBySemester: async (
  semesterId: number
): Promise<CourseOfferingResponse[]> => {
  const response = await apiClient.get<CourseOfferingResponse[]>(
    `${COURSE_OFFERINGS}/by-semester/${semesterId}`
  );
  return response.data;
},


  // POST /api/course-offerings
  createOffering: async (
    data: CourseOfferingRequest
  ): Promise<CourseOfferingResponse> => {
    const response = await apiClient.post<CourseOfferingResponse>(
      COURSE_OFFERINGS,
      data
    );
    return response.data;
  },
};