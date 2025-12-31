// src/lib/api/auth/auth.types.ts

export type UserRole =
  | "SYSTEM_ADMIN"
  | "PRESIDENT"
  | "INSTRUCTOR"
  | "REGISTRAR"
  | "STUDENT"
  | "DEPARTMENT_HEAD"
  | "PROGRAM_OFFICER";

export interface AuthProfile {
  firstName: string;
  middleName?: string; 
  lastName: string;
  username: string;
  email: string;
  phoneNumber?: string; 
  avatarUrl?: string;   
  roles: UserRole[];
  departmentId?: number | null;
  departmentName?: string | null;
}

export interface AuthToken {
  sub: string;
  authorities: string[];
  exp?: number;
  iat?: number;
  departmentId?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface CompleteProfileRequest {
  email: string;
  newPassword: string;
  gender: "MALE" | "FEMALE" | "UNSPECIFIED";
  phoneNumber?: string;
}

export interface MessageResponseDTO {
  message: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

// src/lib/api/auth/auth.types.ts

// 1. Strict Profile Update Request (No name/email/roles)
export interface UserProfileUpdateRequest {
  username: string;
  phoneNumber?: string;
  gender?: string; // "MALE" | "FEMALE"
  profilePictureUrl?: string;
}

// 2. Password Change Request
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}