// --- API Data Structures ---
import type { LucideIcon } from "lucide-react";

export interface ApiUser {
  id: number;
  studentId: string | null;
  username: string;
  email: string;
  firstName: string;
  middleName: string;
  lastName: string;
  gender: string;
  phoneNumber: string | null;
  profilePictureUrl: string | null;
  programId: string | null;
  departmentId: string | null;
  yearLevel: string | null;
  enrollmentDate: string | null;
  status: string | null;
  createdAt: string;
  updatedAt: string | null;
  roles: Array<{ id: number; name: string }>;
  errorMessage: string | null;
  deleted: boolean;
}
export interface Course {
  id: number;
  title: string;
  courseCode: string;
  credits: number;
  description: string;
  programId: number;
  programName: string;
  departmentId: string;
  departmentName: string;
  academicSemesterId: number;
  academicSemesterName: number;
  createdAt: boolean;
  updatedAt: string;
}
export interface Score {
  id: number;
  enrollmentId: number;
  assessmentId: number;
  scoreValue: number;
  recordedByUsername: string;
  recordedDate: string;
  originalScoreValue: number;
  overriden: boolean;
}
export interface StudentData {
  id: number;
  enrollmentId: number;
  assessmentId: number;
  scoreValue: number;
  recordedByUsername: string;
  recordedDate: string;
  originalScoreValue: number;
  overriden: boolean;
}

export interface AssessmentScore {
  id: number;
  enrollmentId: number;
  assessmentId: number;
  scoreValue: number;
  scoreId: number;
  studentId: number;
  studentFullName: string;
  assessmentName: string;  
  overriden: boolean;
}

export interface Sections {
  id: number;
  name: string;
  yearLevel: number;
  programId: number;
  programName: string;
}

export interface Assessment {
  userId: number;
  courseId: number;
  name: string;
  type: string;
  maxScore: number;
  weight: number;
  dueDate: string;
  description: string;
}

// Generic paginated response from backend
export interface ApiResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

// --- UI Data Structures ---
export interface User {
  id: number;
  fullName: string;
  emailAddress: string;
  status: "Active" | "Inactive";
  role: string;
}

// --- Authentication & Role Types ---
export type UserRole =
  | "SYSTEM_ADMIN"
  | "PRESIDENT"
  | "INSTRUCTOR"
  | "REGISTRAR"
  | "STUDENT"
  | "DEPARTMENT_HEAD";

export interface AuthToken {
  sub: string;
  authorities: string[];
  exp?: number;
  iat?: number;
}

// --- Dashboard Component Props ---
export interface DashboardCardProps {
  title: string;
  value: string | number;
  icon?: React.ComponentType<unknown>;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: "blue" | "green" | "yellow" | "red" | "purple";
}

// --- Navigation Types ---
export interface NavMainItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  isActive?: boolean;
  items?: Array<{
    title: string;
    url: string;
  }>;
}

export interface UpdateUserRequest {
  firstName?: string;
  middleName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  gender?: string;
}

export interface UpdateUserPrivilegesRequest {
  roleIds: string[];
}
