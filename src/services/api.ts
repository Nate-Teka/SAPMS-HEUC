import type { ApiUser, ApiResponse } from '@/types'; // Import backend types

// Local Page type for paginated API responses
interface Page<T> {
  content: T[];
  totalElements?: number;
  totalPages?: number;
  size?: number;
  number?: number;
}

// API Configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

// API Client Class (remains the same)
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(`${this.baseURL}${endpoint}`, config);

    if (!response.ok) {
      // Attempt to parse error response for more details
      const errorData = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
      throw new Error(`API request failed: ${response.status} ${response.statusText} - ${errorData.message || ''}`);
    }

    // Handle responses with no content
    if (response.status === 204) {
      return null as T;
    }

    return response.json();
  }

  // GET request
  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  // POST request
  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // PUT request
  async put<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // DELETE request
  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// Create API client instance
export const apiClient = new ApiClient(API_BASE_URL);

// --- UPDATED User Service ---
export const userService = {
  // Returns the API paginated response with ApiUser items
  getAllUsers: () => apiClient.get<ApiResponse<ApiUser>>('/users/all-users'),
  getUserById: (id: number) => apiClient.get<ApiUser>(`/users/${id}`),
  createUser: (userData: unknown) => apiClient.post('/users/create', userData),
  updateUser: (id: number, userData: unknown) => apiClient.put<ApiUser>(`/users/${id}`, userData),
  deleteUser: (id: number) => apiClient.delete<void>(`/users/${id}`),
};

// --- UPDATED Auth Service ---
interface LoginResponse {
  token: string;
  // Add other properties from your JwtResponse if any
}

interface AuthProfile {
  fullName?: string;
  name?: string;
  username?: string;
  email?: string;
  avatar?: string;
  avatarUrl?: string;
}

export const authService = {
  login: (credentials: { username: string; password: string }) =>
    apiClient.post<LoginResponse>('/auth/login', credentials),
  getProfile: () => apiClient.get<AuthProfile>('/auth/me'),
  // Other auth methods...
};
