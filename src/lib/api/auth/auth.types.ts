export type UserRole =
  | "SYSTEM_ADMIN"
  | "PRESIDENT"
  | "INSTRUCTOR"
  | "REGISTRAR"
  | "STUDENT"
  | "DEPARTMENT_HEAD"
  | "PROGRAM_OFFICER";

export interface AuthToken {
  sub: string;
  authorities: string[];
  exp?: number;
  iat?: number;
  departmentId?: number; 
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface AuthProfile {
  fullName?: string;
  username?: string;
  email?: string;
  avatarUrl?: string;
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