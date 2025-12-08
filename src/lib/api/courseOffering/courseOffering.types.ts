// Based on ScheduleSlotDTO.java
export interface ScheduleSlot {
  day: string;
  periods: string;
  room: string;
}

// Based on CourseOfferingRequestDTO.java
export interface CourseOfferingRequest {
  courseId: number;
  contactHours: number;
  academicSemesterId: number;
  instructorId: number;
  yearLevels: number[];
  sectionId: number;
  status: string;
  scheduleSlots: ScheduleSlot[];
}


// Based on CourseOfferingResponseDTO.java (for a 'get by id' in the future)
export interface CourseOfferingResponse {
  id: number;
  status: string;
  scheduleSlots: ScheduleSlot[];
  courseId: number;
  courseCode: string;
  courseTitle: string;
  creditHour: number;
  contactHours: number;
  departmentName: string;
  yearLevels: number[];
  semesterId: number;
  semesterName: string;
  year: number;
  instructorId: number;
  instructorName: string;
  sectionId: number;
  sectionName: string;
  sectionYearLevel: number;
  createdAt: string;
}

export interface UpdateScheduleRequest {
  status: string;
  scheduleSlots: ScheduleSlot[];
}

// ... existing types ...

// --- NEW TYPE FOR BULK CREATION ---
export interface SectionInstructorPair {
  sectionId: number;
  instructorId: number;
}

export interface BulkCourseOfferingRequest {
  courseId: number;
  academicSemesterId: number;
  contactHours: number;
  yearLevels: number[];
  status: string;
  assignments: SectionInstructorPair[]; // This matches the backend DTO
}