export interface Instructor {
  id: number;
  userId: number;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  departmentName?: string;
}

export interface AssignStaffRequest {
  userId: number; 
}

// --- NEW TYPES FOR INSTRUCTOR PORTAL ---

export interface InstructorCourse {
  id: number; // This is the CourseOffering ID
  courseId: number;
  courseTitle: string;
  courseCode: string;
  sectionName: string;
  semesterName: string;
  status: string;
  contactHours: number;
  departmentName?: string;
  enrolledCount?: number;
  sectionYearLevel?: number; // Optional, if you added it to DTO
}

export interface EnrolledStudent {
  id: number; // Student Entity ID
  studentId: string; // The ID Card Number (e.g. ATR/1234/14)
  firstName: string;
  lastName: string;
  email: string;
  status: string; // "ACTIVE", etc.
  grade?: string; // For future grading feature
}