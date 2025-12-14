import apiClient from "../client";
import API_CONFIG from "../config";
import {
  Student,
  StudentPage,
  RegisterStudentRequest,
  UpdateStudentRequest,
  Department,
  Program,
  Section,
  StudentCourse,
  StudentCourseDetail,
  StudentDashboardStats,
  StudentScheduleItem,
  AcademicHistory,
  BatchPromoteRequest,
} from "./student.types";

const { STUDENTS, DEPARTMENTS, PROGRAMS, SECTIONS } = API_CONFIG.ENDPOINTS;

export const getStudents = async (
  page: number,
  size: number,
  search: string
): Promise<StudentPage> => {
  const response = await apiClient.get(STUDENTS, {
    params: { page, size, search: search || null },
  });
  return response.data;
};

export const studentApi = {
  downloadTranscript: async (): Promise<Blob> => {
    const response = await apiClient.get(
      `${STUDENTS}/transcript/download`,
      { responseType: "blob" }
    );
    return response.data;
  },

  getSchedule: async (): Promise<StudentScheduleItem[]> => {
    const { data } = await apiClient.get<StudentScheduleItem[]>(
      `${STUDENTS}/schedule`
    );
    return data;
  },

  getAcademicHistory: async (): Promise<AcademicHistory> => {
    const { data } = await apiClient.get<AcademicHistory>(
      `${STUDENTS}/history`
    );
    return data;
  },
};

export const promoteStudents = async (data: BatchPromoteRequest): Promise<string> => {
  const response = await apiClient.post(`${STUDENTS}/promote`, data);
  return response.data; 
};

export const registerStudent = async (
  data: RegisterStudentRequest
): Promise<Student> => {
  const response = await apiClient.post(`${STUDENTS}/register`, data);
  return response.data;
};

export const getStudentStats = async (): Promise<StudentDashboardStats> => {
  const { data } = await apiClient.get<StudentDashboardStats>(`${STUDENTS}/stats`);
  return data;
};

export const getMyCourses = async (): Promise<StudentCourse[]> => {
  const { data } = await apiClient.get<StudentCourse[]>(`${STUDENTS}/courses`);
  return data;
};

export const getCourseDetail = async (enrollmentId: number): Promise<StudentCourseDetail> => {
  const { data } = await apiClient.get<StudentCourseDetail>(`${STUDENTS}/courses/${enrollmentId}`);
  return data;
};


export const updateStudent = async (
  id: number,
  data: UpdateStudentRequest
): Promise<Student> => {
  const response = await apiClient.put(`${STUDENTS}/${id}`, data);
  return response.data;
};

export const deleteStudent = async (id: number): Promise<void> => {
  await apiClient.delete(`${STUDENTS}/${id}`);
};

export const bulkImportStudents = async (file: File): Promise<any> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiClient.post(`${STUDENTS}/register/bulk`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data; 
};

export const getDepartments = async (): Promise<Department[]> => {
  const response = await apiClient.get(DEPARTMENTS);
  return response.data;
};

export const getPrograms = async (): Promise<Program[]> => {
  const response = await apiClient.get(PROGRAMS);
  return response.data;
};

export const getSections = async (): Promise<Section[]> => {
  const response = await apiClient.get(SECTIONS);
  return response.data;
};