"use client";
import { useEffect, useState } from "react";
import { MetricCard } from "@/components/MetricCard";
import {
  FileBarChart,
  GraduationCap,
  TrendingUp,
  ClipboardCheck,
  ArrowUpRight,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useGetAverageGPA } from "@/lib/api/department/department.hooks";
import { Value } from "@radix-ui/react-select";
import { getAverageGPA } from "@/lib/api/department/department.api";

const Index = () => {

  const {
    data: averageGpaData = [],
    isLoading: averageGpaLoading,
    error: averageGpaError,
  } = useGetAverageGPA();

  const [retentionData, setRetentionData] = useState([]);
  const [graduationData, setGraduationData] = useState([]);
  const [metrics, setMetrics] = useState({
    averageGPA: 0,
    graduatingStudents: 0,
    retentionRate: 0,
    instructorAttendance: 0,
  });

  useEffect(() => {
    if (!averageGpaData.length) return;

    const total = averageGpaData.reduce(
      (sum: number, item: any) => sum + item.averageGpa,
      0
    );

    const average = total / averageGpaData.length;
    setMetrics((prev) => ({
      ...prev,
      averageGPA: average,
    }));
  }, [averageGpaData]);

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Average GPA"
          value={metrics.averageGPA.toFixed(2)}
          subtitle="Across all departments"
          icon={FileBarChart}
          trend={{ value: 2.3, isPositive: true }}
          iconClassName="bg-chart-1/10 text-chart-1"
        />
        <MetricCard
          title="Graduating Students"
          value={metrics.graduatingStudents}
          subtitle="Expected this semester"
          icon={GraduationCap}
          trend={{ value: 5.8, isPositive: true }}
          iconClassName="bg-chart-2/10 text-chart-2"
        />
        <MetricCard
          title="Retention Rate"
          value={`${metrics.retentionRate}%`}
          subtitle="Year-over-year"
          icon={TrendingUp}
          trend={{ value: 2.2, isPositive: true }}
          iconClassName="bg-chart-3/10 text-chart-3"
        />
        <MetricCard
          title="Instructor Attendance"
          value={`${metrics.instructorAttendance}%`}
          subtitle="Monthly average"
          icon={ClipboardCheck}
          trend={{ value: 0.8, isPositive: true }}
          iconClassName="bg-chart-4/10 text-chart-4"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>
              Department GPAs
              <div className="text-sm text-muted-foreground font-mono">
                Current semester performance
              </div>
            </CardTitle>
            <CardDescription>
              <a
                href="/vice-president/department-gpas"
                className="text-sm text-accent hover:text-accent/80 flex items-center gap-1"
              >
                View Details <ArrowUpRight className="h-4 w-4" />
              </a>
            </CardDescription>
          </CardHeader>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={averageGpaData} layout="vertical">
              {console.log ("gpaData", averageGpaData)}
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                type="number"
                domain={[0, 4]}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <YAxis
                dataKey="departmentName"
                type="category"
                width={90}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <Tooltip
                cursor={false}
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                }}
                formatter={(value) => [Number(value).toFixed(2), "GPA"]}
              />
              <Bar
                dataKey="averageGpa"
                fill="var(--chart-1)"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              Student Retention Trend
              <div className="text-sm text-muted-foreground font-mono">
                5-year overview
              </div>
            </CardTitle>
            <CardDescription>
              <a
                href="/vice-president/student-retention"
                className="text-sm text-accent hover:text-accent/80 flex items-center gap-1"
              >
                View Details <ArrowUpRight className="h-4 w-4" />
              </a>
            </CardDescription>
          </CardHeader>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={retentionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                dataKey="year"
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <YAxis
                domain={[75, 100]}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                tickFormatter={(val) => `${val}%`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                }}
                formatter={(value) => [`${value}%`, "Retention Rate"]}
              />
              <Line
                type="monotone"
                dataKey="rate"
                stroke="var(--chart-2)"
                strokeWidth={3}
                dot={{ fill: "var(--chart-2)", strokeWidth: 2, r: 5 }}
                activeDot={{ r: 7, stroke: "var(--chart-2)", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>
              Graduation Status
              <div className="text-sm text-muted-foreground font-mono">
                Current cohort breakdown
              </div>
            </CardTitle>
          </CardHeader>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={graduationData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {graduationData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                }}
                formatter={(value) => [`${value}%`, ""]}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
};

export default Index;
