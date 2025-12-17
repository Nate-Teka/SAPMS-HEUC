
export interface Department {
  id: number; // Java Long
  name: string;
  code: string;
  contactEmail?: string;
  contactPhone?: string;
  officeLocation?: string;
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