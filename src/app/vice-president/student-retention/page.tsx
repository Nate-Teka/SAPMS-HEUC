// File: src/app/vice-president/student-retention/page.tsx
"use client";

import { MetricCard } from "@/components/MetricCard";
import { DataTable } from "@/components/dashboard/DataTable";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, UserMinus, Target, Loader2 } from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Line,
} from "recharts";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

// Import the hook and types
import { useGetRetentionStats } from "@/lib/api/vice-president/vp.hooks";
import { DepartmentRetention } from "@/lib/api/vice-president/vp.types";

// Columns configuration for the table
const columns = [
  {
    key: "department",
    label: "Department",
    className: "font-medium",
  },
  {
    key: "enrolled",
    label: "Enrolled",
  },
  {
    key: "retention",
    label: "Retention Rate",
    render: (item: DepartmentRetention) => (
      <span className="font-semibold">{item.retention.toFixed(1)}%</span>
    ),
  },
  {
    key: "attrition",
    label: "Attrition",
    render: (item: DepartmentRetention) => (
      <span className="text-muted-foreground">{item.attrition} students</span>
    ),
  },
  {
    key: "riskLevel",
    label: "Risk Level",
    render: (item: DepartmentRetention) => {
      const colors = {
        Low: "bg-success/10 text-success",
        Medium: "bg-warning/10 text-warning",
        High: "bg-destructive/10 text-destructive",
      };
      return (
        <Badge
          variant="secondary"
          className={colors[item.riskLevel] || "bg-secondary"}
        >
          {item.riskLevel}
        </Badge>
      );
    },
  },
];

const StudentRetention = () => {
  // Use the hook to fetch real data
  const { data, isLoading, isError } = useGetRetentionStats();

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex h-[80vh] items-center justify-center text-destructive">
        Failed to load retention analytics.
      </div>
    );
  }

  const { metrics, yearlyRetention, retentionByClass, departmentAnalysis } = data;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Overall Retention"
          value={`${metrics.overallRetentionRate}%`}
          subtitle="Current academic year"
          icon={TrendingUp}
          // Dynamic trending could be added here if backend supported previous year comparison
          trend={{ value: 0, isPositive: true }} 
          iconClassName="bg-chart-1/10 text-chart-1"
        />
        <MetricCard
          title="Total Enrolled"
          value={metrics.totalEnrolled.toLocaleString()}
          subtitle="Active students"
          icon={Users}
          iconClassName="bg-chart-2/10 text-chart-2"
        />
        <MetricCard
          title="Attrition Rate"
          value={`${metrics.attritionRate}%`}
          subtitle="Year-over-year"
          icon={UserMinus}
          trend={{ value: 0, isPositive: false }}
          iconClassName="bg-warning/10 text-warning"
        />
        <MetricCard
          title="Target Rate"
          value={`${metrics.targetRate}%`}
          subtitle="Institutional goal"
          icon={Target}
          iconClassName="bg-chart-3/10 text-destructive"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Retention Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Retention Trend vs Target</CardTitle>
            <CardDescription>Historical performance based on cohorts</CardDescription>
          </CardHeader>
          <div className="px-4 pb-4">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={yearlyRetention}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="year"
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                />
                <YAxis
                  domain={[60, 100]} // Adjusted domain for better visibility
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number) => [`${value}%`, ""]}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="rate"
                  name="Actual Rate"
                  stroke="var(--chart-1)"
                  fill="var(--chart-1)"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  name="Target"
                  stroke="var(--chart-4)"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Chart 2: Class Standing */}
        <ClassStandingBarChart retentionByClass={retentionByClass}/>
      </div>

      {/* Department Analysis Table */}
      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Department Retention Analysis</CardTitle>
            <CardDescription>Performance breakdown by academic unit</CardDescription>
          </CardHeader>
          <div className="p-0">
            <DataTable 
              data={departmentAnalysis} 
              columns={columns} 
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default StudentRetention;

// 1. FIXED: Destructure the props in the function signature
export function ClassStandingBarChart({ retentionByClass }: { retentionByClass: any[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Distribution by Class Standing</CardTitle>
        <CardDescription>Active student counts by year level</CardDescription>
      </CardHeader>
      <div className="px-4 pb-4">
        <ResponsiveContainer width="100%" height={300}>
          {/* 2. Added data check to prevent crashes if data is null */}
          <BarChart data={retentionByClass || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              dataKey="semester"
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            />
            <YAxis
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            />
            <Tooltip
              cursor={false}
              contentStyle={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                color: "var(--foreground)" // Fixed tooltip text visibility
              }}
            />
            <Legend />
            <Bar
              dataKey="freshmen"
              name="Year 1 (Freshmen)"
              fill="var(--chart-1)"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="sophomore"
              name="Year 2 (Sophomore)"
              fill="var(--chart-2)"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="junior"
              name="Year 3 (Junior)"
              fill="var(--chart-3)"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="senior"
              name="Year 4+ (Senior)"
              fill="var(--chart-4)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}