export interface SectionRequest {
  name: string;
  yearLevel: number;
  capacity: number;
  programId: number;
}

export interface UpdateSectionRequest {
  name: string;
  yearLevel: number;
  capacity: number;
  programId: number;
}

export interface SectionResponse {
  id: number;
  name: string;
  yearLevel: number;
  capacity: number;
  programId: number;
  programName: string;
  departmentName?: string;
  createdAt: string;   
  updatedAt: string;
}