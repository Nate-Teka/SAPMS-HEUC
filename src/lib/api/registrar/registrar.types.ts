export interface ImportScheduleResponse {
  offeringsCreated: number;
  scheduleSlotsAdded: number;
  errors: string[];
}

export interface EnrollStudentRequest {
  studentId: number;
  courseOfferingId: number;
}

export interface EnrollStudentResponse {
  enrollmentId: number;
  enrollmentDate: string;
  status: string;
  courseOfferingId: number;
  courseCode: string;
  courseTitle: string;
  semesterName: string;
  instructorName: string;
  sectionName: string;
}

export interface StudentSearchResult {
  id: number; 
  fullName: string;
  studentId: string; 
}

export interface CourseOfferingSearchResult {
  id: number; 
  courseName: string;
  sectionName: string;
  instructorName: string;
}


export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number; 
}

export interface RegistrarDashboardStats {
  currentSemesterId: number;
  currentSemesterName: string;
  semesterStatus: string;
  totalActiveOfferings: number;
  totalEnrolledStudents: number;
  studentsWithPendingGrades: number;
  semesterProgressPercentage: number;
}