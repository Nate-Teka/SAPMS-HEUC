export interface InstructorClass {
  courseOfferingId: number;
  courseTitle: string;
  courseCode: string;
  instructorName: string;
  sectionName: string;
  roomNumber: string;
  startTime: string;
  endTime: string;
  status: "PENDING" | "PRESENT" | "ABSENT";
}
