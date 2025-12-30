
export interface StatusSummary {
  onTrack: number;
  atRisk: number;
  behindSchedule: number;
  total: number;
}

export interface DepartmentStatus {
  departmentName: string;
  onTrack: number;
  atRisk: number;
  behind: number;
}

export interface Cohort {
  id: string;
  name: string; 
  total: number;
  onTrack: number;
  completionRate: number;
  avgGpa: number;
}