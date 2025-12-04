// This type is based on your StudentResponse DTO
export interface Student {
  id: number;
  userId: number;
  email: string;
  firstName: string;
  middleName: string;
  lastName: string;
  phoneNumber: string | null;
  gender: string;
  studentId: string;
  status: string;
  yearLevel: number;
  enrollmentDate: string;
  createdAt: string;
  updatedAt: string;
  departmentId: number;
  departmentName?: string;
  programId: number;
  programName?: string;
  sectionId: number;
  sectionName?: string;
}

export interface StudentPage {
  content: Student[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
}

// RegisterStudentRequest matches the API but now allows supplying either IDs or names.
export interface RegisterStudentRequest {
  studentId: string;
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  departmentId?: number;
  departmentName?: string;
  programId?: number;
  programName?: string;
  yearLevel: number;
  sectionId?: number;
  sectionName?: string;
  enrollmentDate?: string;
}

// Update payload (used by forms) still works with IDs but we can mirror the optional names
// if you plan to support name-based updates later.
export interface UpdateStudentRequest {
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  yearLevel: number;
  status: string;
  programId?: number;
  programName?: string;
  sectionId?: number;
  sectionName?: string;
}

// Helper types for dropdowns
export interface Program {
  id: number;
  name: string;
  departmentId: number;
}

export interface Department {
  id: number;
  name: string;
}

export interface Section {
  id: number;
  name: string;
  programId: number;
}