import type {
  ApiUser,
  ApiResponse,
  Course,
  Assessment,
  UpdateUserPrivilegesRequest,
  Score,
  Sections,
  AssessmentScore,
} from "@/types"; // Import backend types

// Generic Page type for paginated API responses
export interface Page<T> {
  content: T[];
  totalElements?: number;
  totalPages?: number;
  size?: number;
  number?: number;
}

// API Base URL (configurable via .env)
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

// -----------------------------------------------------------------------------
// 🔧 API CLIENT
// -----------------------------------------------------------------------------
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("authToken") : null;

    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(`${this.baseURL}${endpoint}`, config);

    if (!response.ok) {
      // Try to extract backend error message
      const errorData = await response
        .json()
        .catch(() => ({ message: "An unknown error occurred" }));
      throw new Error(
        `API request failed: ${response.status} ${response.statusText} - ${
          errorData.message || ""
        }`
      );
    }

    // No content (204)
    if (response.status === 204) {
      return null as T;
    }

    return response.json();
  }

  // HTTP Methods
  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "GET", });
  }

  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "DELETE" });
  }
}

// Create a shared instance
export const apiClient = new ApiClient(API_BASE_URL);

// -----------------------------------------------------------------------------
// 📋 ASSESSMENT SERVICE
// -----------------------------------------------------------------------------
export const assessmentService = {
  getMyAssessments: () =>
    apiClient.get<ApiResponse<Assessment>>("/assessments/my-assessments"),
  getMyStudentsAssessments: (courseId: number) =>
    apiClient.get<ApiResponse<Assessment>>(
      `/assessments/by-course/${courseId}`,
    ),
  deleteAssessment: (id: number) =>
    apiClient.delete<void>(`/assessments/${id}`),
  createAssessment: (assessmentData: unknown) =>
    apiClient.post<Assessment>("/assessments", assessmentData),
  updateAssessment: (id: number, userData: unknown) =>
    apiClient.put<Assessment>(`/assessments/${id}`, userData),
  getAllAssessmentsForCourse: (id: number) =>
    apiClient.delete<Assessment>(`/assessments/${id}`),
};

// -----------------------------------------------------------------------------
// 👥 USER SERVICE
// -----------------------------------------------------------------------------
export const userService = {
  getAllStudents: (roleName: string) =>
    apiClient.get<ApiResponse<ApiUser>>(`/users/all-students/${roleName}`),
  getAllUsers: () => apiClient.get<ApiResponse<ApiUser>>("/users/all-users"),
  getUserById: (id: number) => apiClient.get<ApiUser>(`/users/${id}`),
  createUser: (userData: unknown) =>
    apiClient.post<ApiUser>("/users/create", userData),
  updateUser: (id: number, userData: unknown) =>
    apiClient.put<ApiUser>(`/users/${id}`, userData),
  updateUserPrivileges: (id: number, data: UpdateUserPrivilegesRequest) =>
    apiClient.put<ApiUser>(`/users/${id}/privileges`, data),
  deleteUser: (id: number) => apiClient.delete<void>(`/users/${id}`),
};

// -----------------------------------------------------------------------------
// 📚 Course service
// -----------------------------------------------------------------------------
export const courseService = {
  getAllCourses: (id: number) =>
    apiClient.post<ApiResponse<Course>>(`/courses/by-department/${id}`),
  getCoursesForCurrentInstructor: () =>
    apiClient.get<ApiResponse<Course>>(`/courses/by-instructor/`),
  getCourseById: (id: number) => apiClient.get<Course>(`/courses/${id}`),
  createCourse: (courseData: unknown) =>
    apiClient.post<Course>("/courses", courseData),
  updateCourse: (id: number, courseData: unknown) =>
    apiClient.put<Course>(`/courses/${id}`, courseData),
  deleteCourse: (id: number) => apiClient.delete<void>(`/courses/${id}`),
};

// -----------------------------------------------------------------------------
// 📚 Score service
// -----------------------------------------------------------------------------
export const scoreService = {
  getScores: (courseTitle: string, sectionId: number)=>
    apiClient.get<ApiResponse<Score>>(`/scores/my-student-scores/${sectionId}/${courseTitle}`), 
}


// -----------------------------------------------------------------------------
// 📚 Section service
// -----------------------------------------------------------------------------
export const sectionsService = {
  getSections: ()=>
    apiClient.get<ApiResponse<Sections>>(`/sections/all`), 
}
export const assessmentScoreService = {
  getScores: (sectionId: number, courseTitle: string)=>
    apiClient.get<ApiResponse<AssessmentScore>>(`/scores/my-student-scores/${sectionId}/${courseTitle}`),
  postScores: (payload: unknown)=>
    apiClient.post<ApiResponse<AssessmentScore>>(`/scores`, payload),
}


// -----------------------------------------------------------------------------
// 🔐 AUTH SERVICE
// -----------------------------------------------------------------------------

export interface LoginResponse {
  token: string;
  // Add more if backend returns extra fields like `roles`, `expiresIn`, etc.
}

export interface AuthProfile {
  fullName?: string;
  name?: string;
  username?: string;
  email?: string;
  avatar?: string;
  avatarUrl?: string;
}

export interface CompleteProfileRequest {
  email: string;
  newPassword: string;
  gender: string; // "MALE" | "FEMALE" | "UNSPECIFIED"
  phoneNumber?: string;
}

export const authService = {
  login: (credentials: { username: string; password: string }) =>
    apiClient.post<LoginResponse>("/auth/login", credentials),

  getProfile: () => apiClient.get<AuthProfile>("/auth/me"),

  // Send code to user's email
  requestCode: (email: string) =>
    apiClient.post<string>(
      `/auth/request-code?email=${encodeURIComponent(email)}`
    ),

  // Verify code
  verifyCode: (email: string, code: string) =>
    apiClient.post<string>(
      `/auth/verify-code?email=${encodeURIComponent(
        email
      )}&code=${encodeURIComponent(code)}`
    ),

  // Complete profile (returns token)
  completeProfile: (data: CompleteProfileRequest) =>
    apiClient.post<LoginResponse>("/auth/complete-profile", data),
};
