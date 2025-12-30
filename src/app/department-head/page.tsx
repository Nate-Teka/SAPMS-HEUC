"use client";

import * as React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Users,
  BookOpen,
  GraduationCap,
  Activity,
  FileText,
  Plus,
  Building2,
} from "lucide-react";
import Link from "next/link";

import { useCurrentUser } from "@/lib/api/auth/auth.hooks";
import {
  useGetMyDepartment,
  useGetDashboardStats,
} from "@/lib/api/department/department.hooks";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { GradeDistributionChart } from "@/components/analytics/GradeDistributionChart";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api/client";

const COLORS = ["#22c55e", "#eab308", "#94a3b8", "#ef4444"];

export default function DepartmentHeadDashboard() {
  const { data: user, isLoading: isLoadingUser } = useCurrentUser();
  const { data: department, isLoading: isLoadingDept } = useGetMyDepartment();
  const { data: stats, isLoading: isLoadingStats } = useGetDashboardStats();

  const { data: analytics } = useQuery({
    queryKey: ["dept-analytics"],
    queryFn: async () =>
      (await apiClient.get("/api/analytics/department")).data,
  });

  if (isLoadingUser || isLoadingDept || isLoadingStats) {
    return <DashboardSkeleton />;
  }

  const enrollmentChartData = stats?.enrollmentByYear
    ? Object.entries(stats.enrollmentByYear).map(([key, value]) => ({
        name: key,
        students: value,
      }))
    : [];

  const courseStatusChartData = stats?.courseStatusDistribution
    ? Object.entries(stats.courseStatusDistribution).map(([key, value]) => ({
        name: key,
        value,
      }))
    : [];

  const gradeData = analytics?.gradeDistribution || [];

  return (
    <ScrollArea className="h-[calc(100vh-64px)] w-full">
      <div className="flex flex-col p-6 space-y-6 animate-in fade-in duration-500">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
              {department?.name && (
                <Badge
                  variant="secondary"
                  className="text-sm font-medium px-3 py-1 bg-blue-50 text-blue-700 border-blue-200 gap-2"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  {department.name} Department
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground text-lg">
              Welcome back, {user?.firstName}. Here is the overview for{" "}
              <span className="font-semibold text-foreground">
                {department?.name || "your department"}
              </span>
              .
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/department-head/reports/performance">
                View Reports
              </Link>
            </Button>
            <Button asChild>
              <Link href="/department-head/course-offering">
                <Plus className="mr-2 h-4 w-4" /> Plan Offering
              </Link>
            </Button>
          </div>
        </div>

        {/* Key Stats Row */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Students"
            value={stats?.totalStudents.toString() || "0"}
            change="Registered"
            icon={Users}
          />
          <StatCard
            title="Active Courses"
            value={stats?.activeCourses.toString() || "0"}
            change="This Semester"
            icon={BookOpen}
          />
          <StatCard
            title="Faculty Members"
            value={stats?.totalInstructors.toString() || "0"}
            change="Department Staff"
            icon={GraduationCap}
          />
          <StatCard
            title="Avg. Department GPA"
            value={stats?.avgDepartmentGpa.toFixed(2) || "0.00"}
            change="Cumulative"
            icon={Activity}
          />
        </div>

        {/* Row 1: Enrollment & Course Status */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Card className="col-span-4 border shadow-sm">
            <CardHeader>
              <CardTitle>Student Enrollment by Year</CardTitle>
              <CardDescription>
                Current distribution of students across program years.
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              {enrollmentChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={enrollmentChartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e5e7eb"
                    />
                    <XAxis
                      dataKey="name"
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${value}`}
                    />
                    <Tooltip
                      cursor={{ fill: "transparent" }}
                      contentStyle={{
                        borderRadius: "8px",
                        border: "none",
                        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                      }}
                    />
                    <Bar
                      dataKey="students"
                      fill="#00b4d8"
                      radius={[4, 4, 0, 0]}
                      barSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  No enrollment data available.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="col-span-3 border shadow-sm">
            <CardHeader>
              <CardTitle>Course Status Overview</CardTitle>
              <CardDescription>
                Real-time status of this semester's offerings.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {courseStatusChartData.length > 0 ? (
                <>
                  <div className="h-[300px] flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={courseStatusChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {courseStatusChartData.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground mt-[-20px]">
                    {courseStatusChartData.map((item, index) => (
                      <div key={item.name} className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{
                            backgroundColor: COLORS[index % COLORS.length],
                          }}
                        />
                        {item.name} ({item.value})
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  No course data available.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Row 2: Grade Distribution & Recent Activity */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          
          {/* New Grade Distribution Chart */}
          <div className="col-span-4">
            <GradeDistributionChart
              data={gradeData}
              title="Grade Distribution"
              description="Overview of student performance across all department courses."
            />
          </div>

          {/* Recent Activity (Moved to col-span-3) */}
          <Card className="col-span-3 border shadow-sm h-full">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>
                Latest updates from your department.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {stats?.recentActivities &&
                stats.recentActivities.length > 0 ? (
                  stats.recentActivities.map((activity) => (
                    <div key={activity.id} className="flex items-center">
                      <div className="h-9 w-9 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100 shrink-0">
                        <FileText className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="ml-4 space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {activity.actionType.replace(/_/g, " ")}
                        </p>
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {activity.entityType} ID: {activity.entityId}{" "}
                        </p>
                      </div>
                      <div className="ml-auto font-medium text-xs text-muted-foreground shrink-0">
                        {new Date(activity.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-sm text-muted-foreground py-8">
                    No recent activity found.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ScrollArea>
  );
}

function StatCard({
  title,
  value,
  change,
  icon: Icon,
}: {
  title: string;
  value: string;
  change: string;
  icon: any;
}) {
  return (
    <Card className="border shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{change}</p>
      </CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-7">
        <Skeleton className="col-span-4 h-[400px] rounded-xl" />
        <Skeleton className="col-span-3 h-[400px] rounded-xl" />
      </div>
      <div className="grid gap-4 md:grid-cols-7">
        <Skeleton className="col-span-4 h-[400px] rounded-xl" />
        <Skeleton className="col-span-3 h-[400px] rounded-xl" />
      </div>
    </div>
  );
}