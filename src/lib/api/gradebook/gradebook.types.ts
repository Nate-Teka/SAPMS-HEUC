export interface GradebookData {
  courseId: number;
  courseName: string;
  sectionName: string;
  columns: AssessmentColumn[];
  rows: StudentGradeRow[];
}

export interface AssessmentColumn {
  assessmentId: number;
  title: string;
  maxScore: number;
  weight: number;
}

export interface StudentGradeRow {
  enrollmentId: number; 
  studentIdString: string; 
  fullName: string;
  scores: Record<number, number>; 
}

export interface SaveScoreRequest {
  enrollmentId: number;
  assessmentId: number;
  score: number;
}