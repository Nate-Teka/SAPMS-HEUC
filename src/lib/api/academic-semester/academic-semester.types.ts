// @src/lib/api/academic-semester/academic-semester.types.ts
export interface AcademicSemester {
  id: number;
  name: string;
  year: number;
  type?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  isCurrent: boolean;
}

export interface AcademicSemesterPayload {
  name: string;
  year: number;
  type?: string | null;
  startDate?: string | null;
  endDate?: string | null;
}