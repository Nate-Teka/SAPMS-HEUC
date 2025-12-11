export interface ScheduleEvent {
  courseOfferingId: number;
  courseName: string;
  courseCode: string;
  sectionName: string;
  dayOfWeek: string; 
  startTime: string; 
  endTime: string;  
  room: string;
  color: string;
}