"use client";
import React, { useMemo } from "react";
import { MetricCard } from "@/components/MetricCard";
import { DataTable } from "@/components/dashboard/DataTable";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  GraduationCap,
  Users,
  AlertTriangle,
  CheckCircle,
  Loader2,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Import hooks and types
import {
  useGetGraduationStatus,
  useGetDepartmentStatus,
  useGetCohorts,
} from "@/lib/api/graduation/gradution.hook";
import { Cohort } from "@/lib/api/graduation/graduation.types";
import { useGetCurrentSemester } from "@/lib/api/academic-semester/academic-semester.hooks";

const columns = [
  {
    key: "name",
    label: "Program / Cohort",
    className: "font-medium",
  },
  {
    key: "total",
    label: "Total Students",
  },
  {
    key: "onTrack",
    label: "On Track",
    render: (item: Cohort) => (
      <span className="text-emerald-600 font-medium">{item.onTrack}</span>
    ),
  },
  {
    key: "completionRate",
    label: "Credit Completion",
    render: (item: Cohort) => (
      <div className="flex items-center gap-3 min-w-[150px]">
        <Progress value={item.completionRate} className="h-2 flex-1" />
        <span className="text-sm text-muted-foreground w-10">
          {item.completionRate.toFixed(0)}%
        </span>
      </div>
    ),
  },
  {
    key: "avgGpa",
    label: "Avg GPA",
    render: (item: Cohort) => (
      <span className="font-semibold">{item.avgGpa.toFixed(2)}</span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (item: Cohort) => {
      const rate = item.completionRate;
      let status = "Monitor";
      let variant = "bg-warning/10 text-warning";

      if (rate >= 90) {
        status = "Excellent";
        variant = "bg-emerald-100 text-emerald-700 border-emerald-200";
      } else if (rate >= 85) {
        status = "Good";
        variant = "bg-blue-100 text-blue-700 border-blue-200";
      }

      return (
        <Badge variant="secondary" className={variant}>
          {status}
        </Badge>
      );
    },
  },
];

const GraduatingStudents = () => {
  // 1. Get Current Semester ID to pass to hooks
  const { currentSemesterId } = useGetCurrentSemester();

  // 2. Fetch Data
  const { data: statusSummary, isLoading: loadingStatus } = useGetGraduationStatus(currentSemesterId);
  const { data: deptStatus, isLoading: loadingDepts } = useGetDepartmentStatus(currentSemesterId);
  const { data: cohorts, isLoading: loadingCohorts } = useGetCohorts(currentSemesterId);

  // 3. Prepare Data for Charts
  const statusChartData = useMemo(() => {
    if (!statusSummary) return [];
    return [
      { name: "On Track", value: statusSummary.onTrack, color: "var(--success)" }, // Ensure CSS variable exists or use hex '#10b981'
      { name: "At Risk", value: statusSummary.atRisk, color: "var(--warning)" },   // '#f59e0b'
      { name: "Behind", value: statusSummary.behindSchedule, color: "var(--destructive)" }, // '#ef4444'
    ];
  }, [statusSummary]);

  const isLoading = loadingStatus || loadingDepts || loadingCohorts;

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Calculate percentages for summary cards
  const total = statusSummary?.total || 0;
  const onTrackPct = total > 0 ? ((statusSummary?.onTrack || 0) / total) * 100 : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Graduating Class"
          value={total.toLocaleString()}
          subtitle="Expected this semester"
          icon={GraduationCap}
          iconClassName="bg-blue-100 text-blue-600"
        />
        <MetricCard
          title="On Track"
          value={statusSummary?.onTrack || 0}
          subtitle={`${onTrackPct.toFixed(1)}% of total`}
          icon={CheckCircle}
          trend={{ value: 0, isPositive: true }} // Backend doesn't provide trend yet
          iconClassName="bg-emerald-100 text-emerald-600"
        />
        <MetricCard
          title="At Risk"
          value={statusSummary?.atRisk || 0}
          subtitle="GPA < 2.0 or low credits"
          icon={AlertTriangle}
          iconClassName="bg-amber-100 text-amber-600"
        />
        <MetricCard
          title="Behind Schedule"
          value={statusSummary?.behindSchedule || 0}
          subtitle="Failed courses found"
          icon={Users}
          iconClassName="bg-red-100 text-red-600"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Graduation Status Distribution</CardTitle>
            <CardDescription>Overall student progress breakdown</CardDescription>
          </CardHeader>
          <div className="flex items-center justify-center relative">
            {total === 0 ? (
                <div className="h-[280px] flex items-center justify-center text-muted-foreground">
                    No data available
                </div>
            ) : (
                <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                    <Pie
                    data={statusChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={4}
                    dataKey="value"
                    >
                    {statusChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                    </Pie>
                    <Tooltip
                        cursor={false}
                        contentStyle={{
                            backgroundColor: "var(--card)",
                            borderRadius: "8px",
                            border: "1px solid var(--border)",
                        }}
                    />
                </PieChart>
                </ResponsiveContainer>
            )}
            
            {/* Center Label for Total */}
            {total > 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-3xl font-bold">{total}</span>
                    <span className="text-xs text-muted-foreground uppercase">Students</span>
                </div>
            )}
          </div>
          <div className="flex justify-center gap-6 mt-4 pb-6">
            {statusChartData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-muted-foreground">{item.name}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Bar Chart: Department Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Status by Department</CardTitle>
            <CardDescription>Breakdown across academic units</CardDescription>
          </CardHeader>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={deptStatus}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="departmentName"
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                interval={0}
                angle={-15} // Slight angle for long dept names
                textAnchor="end"
                height={60}
              />
              <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <Tooltip
                cursor={{ fill: 'var(--muted)' }}
                contentStyle={{
                  backgroundColor: "var(--card)",
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                }}
              />
              <Legend />
              <Bar
                dataKey="onTrack"
                name="On Track"
                fill="var(--success)" // Use CSS var or hex #10b981
                stackId="a"
                radius={[0, 0, 4, 4]}
              />
              <Bar
                dataKey="atRisk"
                name="At Risk"
                fill="var(--warning)" // Use CSS var or hex #f59e0b
                stackId="a"
              />
              <Bar
                dataKey="behind"
                name="Behind"
                fill="var(--destructive)" // Use CSS var or hex #ef4444
                stackId="a"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Cohort Details Table */}
      <Card>
        <CardHeader>
          <CardTitle>Cohort Details</CardTitle>
          <CardDescription>Detailed progress by academic program</CardDescription>
        </CardHeader>
        <DataTable data={cohorts || []} columns={columns} />
      </Card>
    </div>
  );
};

export default GraduatingStudents;