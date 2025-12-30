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

export interface InstructorCourse {
  id: number;
  courseId: number;
  courseTitle: string;
  courseCode: string;
  sectionName: string;
  semesterName: string;
  status: string;
  contactHours: number;
  departmentName?: string;
  enrolledCount?: number;
  sectionYearLevel?: number;
}

export interface EnrolledStudent {
  id: number;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
  grade?: string;
}
