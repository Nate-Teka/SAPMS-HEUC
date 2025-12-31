"use client";
import React, { useMemo } from "react";
import { MetricCard } from "@/components/MetricCard";
import {
  FileBarChart,
  GraduationCap,
  TrendingUp,
  ClipboardCheck,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

// API Hooks
import { useGetAverageGPA } from "@/lib/api/department/department.hooks";
import { useGetRetentionStats } from "@/lib/api/vice-president/vp.hooks";
import { useGetGraduationStatus } from "@/lib/api/graduation/gradution.hook"; //
import { useGetCurrentSemester } from "@/lib/api/academic-semester/academic-semester.hooks"; //

// Shared Components
import { ClassStandingBarChart } from "./student-retention/page";
import { GraduationStatusPieChart } from "./graduating-students/page"; //

const Index = () => {
  // 1. Fetch Semester and Retention Data
  const { currentSemesterId } = useGetCurrentSemester();
  const { data: averageGpaData = [], isLoading: averageGpaLoading } =
    useGetAverageGPA();
  const { data: retentionStats, isLoading: retentionLoading } =
    useGetRetentionStats();

  // 2. Fetch Graduation Data
  const { data: statusSummary, isLoading: graduationLoading } =
    useGetGraduationStatus(currentSemesterId);

  // 3. Prepare Data for Charts
  const stats = useMemo(() => {
    const totalGpa = averageGpaData.reduce(
      (sum: number, item: any) => sum + item.averageGpa,
      0
    );
    const avgGpa =
      averageGpaData.length > 0 ? totalGpa / averageGpaData.length : 0;

    return {
      averageGPA: avgGpa,
      graduatingStudents: statusSummary?.total || 0, // Use real graduation data
      retentionRate: retentionStats?.metrics.overallRetentionRate || 0,
      instructorAttendance: 92,
    };
  }, [averageGpaData, retentionStats, statusSummary]);

  const statusChartData = useMemo(() => {
    if (!statusSummary) return [];
    return [
      { name: "On Track", value: statusSummary.onTrack, color: "#10b981" },
      { name: "At Risk", value: statusSummary.atRisk, color: "#f59e0b" },
      { name: "Behind", value: statusSummary.behindSchedule, color: "#ef4444" },
    ];
  }, [statusSummary]);

  if (averageGpaLoading || retentionLoading || graduationLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Average GPA"
          value={stats.averageGPA.toFixed(2)}
          subtitle="Across all departments"
          icon={FileBarChart}
          iconClassName="bg-chart-1/10 text-chart-1"
        />
        <MetricCard
          title="Graduating Students"
          value={stats.graduatingStudents}
          subtitle="Expected this semester"
          icon={GraduationCap}
          iconClassName="bg-chart-2/10 text-chart-2"
        />
        <MetricCard
          title="Retention Rate"
          value={`${stats.retentionRate}%`}
          subtitle="Year-over-year"
          icon={TrendingUp}
          iconClassName="bg-chart-3/10 text-chart-3"
        />
        <MetricCard
          title="Instructor Attendance"
          value={`${stats.instructorAttendance}%`}
          subtitle="Monthly average"
          icon={ClipboardCheck}
          iconClassName="bg-chart-4/10 text-chart-4"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department GPAs */}
        <Card>
          <CardHeader>
            <CardTitle>Department GPAs</CardTitle>
            <CardDescription>
              <a
                href="/vice-president/department-gpas"
                className="text-sm text-accent hover:text-accent/80 flex items-center gap-1"
              >
                View Details <ArrowUpRight className="h-4 w-4" />
              </a>
            </CardDescription>
          </CardHeader>
          <div className="p-4">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={averageGpaData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" domain={[0, 4]} tick={{ fontSize: 12 }} />
                <YAxis
                  dataKey="departmentName"
                  type="category"
                  width={90}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip
                  cursor={false}
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    borderRadius: "8px",
                  }}
                />
                <Bar
                  dataKey="averageGpa"
                  fill="var(--chart-1)"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Graduation Status Pie Chart */}
        <GraduationStatusPieChart
          statusChartData={statusChartData}
          total={statusSummary?.total || 0}
        />

        {/* Retention by Class */}
        <div className="lg:col-span-2">
          <ClassStandingBarChart
            retentionByClass={retentionStats?.retentionByClass || []}
          />
        </div>
      </div>
    </div>
  );
};

export default Index;
