export interface GradingScale {
  id: number;
  letterGrade: string;
  minScore: number;
  maxScore: number;
  gradePoint: number;
  description: string;
}

export interface GradingScaleRequest {
  letterGrade: string;
  minScore: number;
  maxScore: number;
  gradePoint: number;
  description: string;
}