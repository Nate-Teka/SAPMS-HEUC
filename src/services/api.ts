import type { ApiUser, ApiResponse } from "@/types"; // Import backend types

// Add this import or define Student in this file
export interface Student {
  id?: number;
  studentId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  gender?: string;
  phoneNumber?: string;
}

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
      const errorData = await response
        .json()
        .catch(() => ({ message: "An unknown error occurred" }));
      throw new Error(
        `API request failed: ${response.status} ${response.statusText} - ${
          errorData.message || ""
        }`
      );
    }

    if (response.status === 204) return null as T;

    return response.json();
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "GET" });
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

// Shared instance
export const apiClient = new ApiClient(API_BASE_URL);

// -----------------------------------------------------------------------------
// 👥 USER SERVICE
// -----------------------------------------------------------------------------
export const userService = {
  bulkAddStudents: (students: Student[]) =>
    apiClient.post<ApiResponse<Student>>("/students/bulk", students), // ✅ comma instead of semicolon

  getAllUsers: () => apiClient.get<ApiResponse<ApiUser>>("/users/all-users"),
  getUserById: (id: number) => apiClient.get<ApiUser>(`/users/${id}`),
  createUser: (userData: unknown) =>
    apiClient.post<ApiUser>("/users/create", userData),
  updateUser: (id: number, userData: unknown) =>
    apiClient.put<ApiUser>(`/users/${id}`, userData),
  deleteUser: (id: number) => apiClient.delete<void>(`/users/${id}`),
};

// -----------------------------------------------------------------------------
// 🔐 AUTH SERVICE
// -----------------------------------------------------------------------------
export interface LoginResponse {
  token: string;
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
  gender: string;
  phoneNumber?: string;
}

export const authService = {
  login: (credentials: { username: string; password: string }) =>
    apiClient.post<LoginResponse>("/auth/login", credentials),

  getProfile: () => apiClient.get<AuthProfile>("/auth/me"),

  requestCode: (email: string) =>
    apiClient.post<string>(
      `/auth/request-code?email=${encodeURIComponent(email)}`
    ),

  verifyCode: (email: string, code: string) =>
    apiClient.post<string>(
      `/auth/verify-code?email=${encodeURIComponent(
        email
      )}&code=${encodeURIComponent(code)}`
    ),

  completeProfile: (data: CompleteProfileRequest) =>
    apiClient.post<LoginResponse>("/auth/complete-profile", data),
};
