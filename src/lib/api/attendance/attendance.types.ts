export interface AttendanceSheet {
  sessionId: number | null; 
  date: string; 
  students: StudentAttendanceRow[];
}

export interface StudentAttendanceRow {
  studentId: number;
  studentName: string;
  studentIdString: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED" | null;
  remarks?: string;
}

export interface SaveAttendanceRequest {
  courseOfferingId: number;
  date: string;
  records: {
    studentId: number;
    status: string;
    remarks?: string;
  }[];
}