import apiClient from "@/lib/api/client";
import API_CONFIG from "@/lib/api/config";
import { 
  ImportScheduleResponse, 
  EnrollStudentRequest, 
  EnrollStudentResponse,
  PagedResponse,
  StudentSearchResult,
  CourseOfferingSearchResult,
  RegistrarDashboardStats,
} from "./registrar.types";

const {REGISTRAR} = API_CONFIG.ENDPOINTS

export const searchStudents = async (
  query: string
): Promise<StudentSearchResult[]> => {
  // Assuming your API supports a 'search' param
  // Adjust 'page=0&size=20' as needed
  const response = await apiClient.get(
    `${API_CONFIG.ENDPOINTS.STUDENTS}/search?query=${query}&page=0&size=20`
  );
  // Assuming the API returns a PagedResponse, we just want the content
  return response.data.content;
};
export const registrarApi = {
  getDashboardStats: async (): Promise<RegistrarDashboardStats> => {
    const response = await apiClient.get<RegistrarDashboardStats>(`${REGISTRAR}/stats`);
    return response.data;
  },
};
/**
 * Uploads the course schedule Excel file.
 * @param file The Excel file (.xlsx) to upload
 */
export const importSchedule = async (
  file: File
): Promise<ImportScheduleResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiClient.post(
    `${API_CONFIG.ENDPOINTS.COURSE_OFFERINGS}/import`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return response.data;
};

export const searchCourseOfferings = async (
  semesterId: number,
  query: string
): Promise<CourseOfferingSearchResult[]> => {
  // We need a /search endpoint on the backend for this.
  // If we don't have one, we can just fetch all for a semester.
  // Let's assume GET /api/course-offerings/by-semester/{id} works for now.
  
  // This is a temporary solution. A real search query is better.
  const response = await apiClient.get(
    `${API_CONFIG.ENDPOINTS.COURSE_OFFERINGS}/by-semester/${semesterId}`
  );
  
  // This returns ALL offerings for the semester.
  // We will filter it on the client side.
  const allOfferings: CourseOfferingSearchResult[] = response.data;

  // Filter the results based on the query
  const lowerQuery = query.toLowerCase();
  return allOfferings.filter(
    (offering) =>
      offering.courseName.toLowerCase().includes(lowerQuery) ||
      offering.sectionName.toLowerCase().includes(lowerQuery)
  );
};

/**
 * Enrolls a student into a course offering.
 * @param data The student ID and course offering ID
 */
export const enrollStudent = async (
  data: EnrollStudentRequest
): Promise<EnrollStudentResponse> => {
  const response = await apiClient.post(
    `${API_CONFIG.ENDPOINTS.ENROLLMENTS}/registrar`,
    data
  );
  return response.data;
};