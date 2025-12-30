"use client";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { DataTable, type Column } from "@/components/dashboard/DataTable";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useGetAverageGPA,
  useGPATrends,
} from "@/lib/api/department/department.hooks";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@radix-ui/react-select";
import { useEffect, useState } from "react";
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
  Legend,
} from "recharts";

interface DepartmentGpa {
  department: string;
  gpa: number;
}

interface GpaTrend {
  semester: number;
  department: string;
  currentGpa: number;
  enrolledStudents: number;
  semesterChange: number;
  status: string;
}

const DepartmentGPAs = () => {
  const {
    data: gpaData = [],
    isLoading: gpaLoading,
    error: gpaError,
  } = useGetAverageGPA();
  const {
    data: gpaTrendData = [],
    isLoading: gpaTrendLoading,
    error: gpaTrendError,
  } = useGPATrends();

  const [chartData, setChartData] = useState<DepartmentGpa[]>([]);
  const [wideTrendData, setWideTrendData] = useState<any[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);

  // Map GPA by department (bar chart)
  useEffect(() => {
    if (!gpaData.length) return;
    const mapped = gpaData.map((item: any) => ({
      department: item.departmentName,
      gpa: Number(item.averageGpa.toFixed(2)),
    }));
    setChartData(mapped);
  }, [gpaData]);

  // Transform GPA trends to wide format for line chart
  useEffect(() => {
    if (!gpaTrendData.length) return;

    const deptSet = new Set<string>();
    const semMap: Record<string, Record<string, number>> = {};

    gpaTrendData.forEach((item: GpaTrend) => {
      deptSet.add(item.department);
      if (!semMap[item.semester]) semMap[item.semester] = {};
      semMap[item.semester][item.department] = Number(
        item.currentGpa.toFixed(2)
      );
    });

    const wideData = Object.entries(semMap).map(([semester, deptGpaMap]) => ({
      semester,
      ...deptGpaMap,
    }));

    setDepartments(Array.from(deptSet));
    setWideTrendData(wideData);
    console.log("Wide data:", gpaTrendData);
  }, [gpaTrendData]);

  const statusColorMap: Record<
    "Excellent" | "Good" | "Needs Attention" | "Bad" | "N/A",
    string
  > = {
    Excellent: "bg-success/10 hover:bg-success/20 text-success",
    Good: "bg-info/10 hover:bg-info/20 text-info",
    "Needs Attention": " bg-yellow-600/10 hover:bg-yellow-600/20 text-yellow-600",
    Bad: "bg-destructive/10 hover:bg-destructive/20 text-destructive",
    "N/A": "bg-muted text-muted-foreground",
  };

  const columns: Column<GpaTrend>[] = [
    {
      key: "department",
      label: "Department",
    },
    {
      key: "currentGpa",
      label: "Current GPA",
      render: (row: GpaTrend) => (
        <span className="font-semibold text-foreground">
          {row.currentGpa.toFixed(2)}
        </span>
      ),
    },
    {
      key: "enrolledStudents",
      label: "Enrolled Students",
    },
    {
      key: "semesterChange",
      label: "Semester Change",
      render: (item: GpaTrend) => {
        const isPositive = item.semesterChange > 0;
        const getBadgeStyles = () => {
          if (item.semesterChange == null)
            return "bg-muted text-muted-foreground";
          return item.semesterChange > 0
            ? "bg-success/10 text-success hover:bg-success/20"
            : "bg-destructive/10 text-destructive hover:bg-destructive/20";
        };
        return (
          <Badge variant="secondary" className={getBadgeStyles()}>
            {item.semesterChange != null
              ? item.semesterChange > 0
                ? `+${item.semesterChange}`
                : item.semesterChange
              : "-"}
          </Badge>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      render: (row: GpaTrend) => {
        const color = statusColorMap[row.status as keyof typeof statusColorMap];
        return <Badge variant="secondary" className={color}>{row.status}</Badge>;
      },
    },
  ];

  if (gpaLoading || gpaTrendLoading) return <div>Loading...</div>;
  if (gpaError || gpaTrendError) return <div>Error loading GPA data</div>;

  return (
    <div className="space-y-6">
      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>GPA by Department</CardTitle>
            <CardDescription>Current semester rankings</CardDescription>
          </CardHeader>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={chartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                type="number"
                domain={[0, 4]}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              />
              <YAxis
                dataKey="department"
                type="category"
                width={160}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <Tooltip
                formatter={(value: number) => [value.toFixed(2), "GPA"]}
                cursor={false}
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                }}
              />
              <Bar dataKey="gpa" fill="#00b4d8" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <Select>
            {/* TODO: Make this work for both gpa by department, department performance details and gpa trends */}
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Time range and department" />
            </SelectTrigger>
            <SelectContent className="bg-card">
              {departments.map((dept) => (
                <SelectItem key={dept} value={dept}>
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <CardHeader>
            <CardTitle>GPA Trends</CardTitle>
            <CardDescription>Departments performance over time</CardDescription>
          </CardHeader>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={wideTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                dataKey="semester"
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                }}
              />
              <Legend />
              {departments.map((dept, index) => (
                <Line
                  key={dept}
                  type="monotone"
                  dataKey={dept}
                  stroke={`var(--chart-${index + 1})`}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Department Performance Details</CardTitle>
          <CardDescription>
            Complete breakdown of all departments
          </CardDescription>
        </CardHeader>
        <DataTable data={gpaTrendData} columns={columns} />
      </Card>
    </div>
  );
};

export default DepartmentGPAs;
