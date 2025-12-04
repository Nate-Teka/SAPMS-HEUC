// src/lib/api/auth/auth.types.ts

// This is the list of roles you provided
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
  middleName?: string; // Optional if it might be null
  lastName: string;
  username: string;
  email: string;
  phoneNumber?: string; // Optional if it might be null
  avatarUrl?: string;   // Optional if it might be null
  roles: UserRole[];
  departmentId?: number | null;
  departmentName?: string | null;
}

// The rest of your types remain the same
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