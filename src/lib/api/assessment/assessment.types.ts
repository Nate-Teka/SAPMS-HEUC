export interface AssessmentResponse {
  id: number;
  courseOfferingId: number;
  name: string;
  type: string;
  maxScore: number;
  weight: number; 
  isBase: boolean;
  description?: string;
  dueDate?: string;
  createdAt: string;
}

export interface AssessmentRequest {
  courseOfferingId: number
  name: string;
  type: string; 
  maxScore: number;
  weight: number; 
  isBase: boolean;
  description?: string;
  dueDate?: string;
}