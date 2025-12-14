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

export interface StudentCourse {
  enrollmentId: number;
  courseOfferingId: number;
  courseCode: string;
  courseTitle: string;
  sectionName: string;
  contactHours: number;
  instructorName: string;
  semesterName: string;
  status: string;
  currentGrade?: number;
  letterGrade?: string;
}

export interface StudentAssessment {
  assessmentName: string;
  type: string;
  weight: number;
  maxScore: number;
  scored: number | null;
  status: "GRADED" | "PENDING";
}

export interface StudentAttendance {
  date: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
  remarks?: string;
}

export interface StudentCourseDetail {
  enrollmentId: number;
  courseTitle: string;
  courseCode: string;
  instructorName: string;
  totalGrade: number;
  maxPossibleGrade?: number;
  letterGrade?: string;
  gradePoint?: number;
  assessments: StudentAssessment[];
  attendance: StudentAttendance[];
}

export interface StudentDashboardStats {
  semesterGPA: number;
  cumulativeGPA: number;
  totalCreditsEarned: number;
  currentSemesterCredits: number;
}

export interface StudentScheduleItem {
  day: string;
  courseCode: string;
  courseTitle: string;
  time: string;
  room: string;
  instructor: string;
}

export interface SemesterRecord {
  semesterId: number;
  semesterName: string;
  year: number;
  status: "ACTIVE" | "ARCHIVED" | "PLANNED";
  semesterGPA: number;
  semesterCredits: number;
  courses: StudentCourse[];
}

export interface AcademicHistory {
  studentName: string;
  studentId: string;
  cumulativeGPA: number;
  totalCreditsEarned: number;
  semesters: SemesterRecord[];
}

export interface BatchPromoteRequest {
  programId: number;
  currentYearLevel: number;
  nextYearLevel: number;
  isGraduating: boolean;
}

