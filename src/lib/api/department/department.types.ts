import { any } from "zod";
import { AuditLogResponse } from "../audit-log/audit-log.types";

export interface Department {
  id: number; 
  name: string;
  code: string;
  contactEmail?: string;
  contactPhone?: string;
  officeLocation?: string;
  description?: string;
  departmentHeadId?: number;
  departmentHeadName?: string;
}

export interface DepartmentRequest {
  name: string;
}

export interface SimpleUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
}

export interface DeptCourse {
  offeringId: number;
  courseName: string;
  courseCode: string;
  sectionName: string;
  instructorName: string;
  semesterName: string;
  studentCount: number;
}

export interface DashboardStats {
  totalStudents: number;
  totalInstructors: number;
  activeCourses: number;
  avgDepartmentGpa: number;
  enrollmentByYear: Record<string, number>;
  courseStatusDistribution: Record<string, number>;
  recentActivities: AuditLogResponse[]; 
}

export interface InstructorAttendanceSummary {
  instructorId: number;
  instructorName: string;
  totalSessionsScheduled: number;
  presentCount: number;
  absentCount: number;
  attendanceRate: number;
}

export interface StudentAttendanceSummary {
  studentId: string;
  studentName: string;
  courseCode: string;
  courseTitle: string;
  sectionName: string;
  totalSessions: number;
  absentSessions: number;
  absencePercentage: number;
  status: "ACTIVE" | "NG" | "WARNING"; 
}