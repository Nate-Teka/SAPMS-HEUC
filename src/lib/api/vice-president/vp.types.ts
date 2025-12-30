
export interface RetentionMetrics {
  overallRetentionRate: number;
  totalEnrolled: number;
  attritionRate: number;
  targetRate: number;
}

export interface RetentionTrend {
  year: string;
  rate: number;
  target: number;
}

export interface ClassStandingRetention {
  semester: string;
  freshmen: number;
  sophomore: number;
  junior: number;
  senior: number;
}

export interface DepartmentRetention {
  department: string;
  retention: number;
  enrolled: number;
  attrition: number;
  riskLevel: "Low" | "Medium" | "High";
}

export interface RetentionDashboardData {
  metrics: RetentionMetrics;
  yearlyRetention: RetentionTrend[];
  retentionByClass: ClassStandingRetention[];
  departmentAnalysis: DepartmentRetention[];
}
export interface InstructorAttendanceDashboard {
  metrics: {
    averageAttendance: string;
    totalFaculty: number;
    perfectAttendance: number;
    belowTarget: number;
  };
  monthlyTrend: Array<{ month: string; rate: number }>;
  departmentAttendance: Array<{ department: string; rate: number }>;
  absenceReasons: Array<{ reason: string; count: number; percentage: number }>;
  departmentSummary: Array<{
    id: string;
    department: string;
    faculty: number;
    avgAttendance: number;
    perfectRecord: number;
    belowTarget: number;
    status: string;
  }>;
}