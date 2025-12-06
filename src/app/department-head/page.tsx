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
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { 
  Users, 
  BookOpen, 
  GraduationCap, 
  Activity, 
  ArrowUpRight, 
  CalendarClock, 
  FileText, 
  Plus 
} from "lucide-react";
import Link from "next/link";

import { useCurrentUser } from "@/lib/api/auth/auth.hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

// --- MOCK DATA (Replace with API calls later) ---
const enrollmentData = [
  { name: "Year 1", students: 120 },
  { name: "Year 2", students: 98 },
  { name: "Year 3", students: 86 },
  { name: "Year 4", students: 75 },
  { name: "Year 5", students: 60 },
];

const performanceData = [
  { month: "Sem 1", avgGPA: 2.8 },
  { month: "Sem 2", avgGPA: 2.9 },
  { month: "Sem 3", avgGPA: 3.1 },
  { month: "Sem 4", avgGPA: 3.0 },
  { month: "Sem 5", avgGPA: 3.2 },
];

const courseStatusData = [
  { name: "Active", value: 12, color: "#22c55e" }, // green-500
  { name: "Planned", value: 5, color: "#eab308" }, // yellow-500
  { name: "Completed", value: 8, color: "#94a3b8" }, // slate-400
];

const recentActivities = [
  { id: 1, action: "New Course Approved", detail: "Advanced Java Programming", time: "2 hours ago" },
  { id: 2, action: "Grade Sheet Submitted", detail: "Database Systems - Sec 2", time: "5 hours ago" },
  { id: 3, action: "Instructor Assigned", detail: "Abebe K. to Network Security", time: "1 day ago" },
];

export default function DepartmentHeadDashboard() {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* --- Header --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.firstName}. Here is what's happening in your department today.
          </p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline" asChild>
             <Link href="/department-head/reports/performance">View Reports</Link>
           </Button>
           <Button asChild>
             <Link href="/department-head/course-offering">
                <Plus className="mr-2 h-4 w-4" /> Plan Offering
             </Link>
           </Button>
        </div>
      </div>

      {/* --- Key Metrics Grid --- */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total Students" 
          value="439" 
          change="+12% from last sem" 
          icon={Users} 
        />
        <StatCard 
          title="Active Courses" 
          value="24" 
          change="3 pending approval" 
          icon={BookOpen} 
        />
        <StatCard 
          title="Faculty Members" 
          value="18" 
          change="2 on leave" 
          icon={GraduationCap} 
        />
        <StatCard 
          title="Avg. Department GPA" 
          value="3.12" 
          change="+0.4% increase" 
          icon={Activity} 
        />
      </div>

      {/* --- Charts Section --- */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        
        {/* Main Chart: Enrollment Distribution */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Student Enrollment by Year</CardTitle>
            <CardDescription>Current distribution of students across program years.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={enrollmentData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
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
                    cursor={{fill: 'transparent'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="students" fill="#00b4d8" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Side Chart: Course Status */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Course Status Overview</CardTitle>
            <CardDescription>Real-time status of this semester's offerings.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={courseStatusData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {courseStatusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 text-sm text-muted-foreground mt-[-20px]">
                {courseStatusData.map((item) => (
                    <div key={item.name} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        {item.name} ({item.value})
                    </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* --- Lower Section: Recent Activity & Quick Links --- */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        
        {/* Recent Activity List */}
        <Card className="col-span-4">
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest updates from your department.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    {recentActivities.map((activity) => (
                        <div key={activity.id} className="flex items-center">
                            <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center border">
                                <FileText className="h-4 w-4 text-primary" />
                            </div>
                            <div className="ml-4 space-y-1">
                                <p className="text-sm font-medium leading-none">{activity.action}</p>
                                <p className="text-sm text-muted-foreground">{activity.detail}</p>
                            </div>
                            <div className="ml-auto font-medium text-xs text-muted-foreground">
                                {activity.time}
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
        
        {/* Quick Actions / Performance Trend */}
        <Card className="col-span-3">
            <CardHeader>
                <CardTitle>Academic Trend</CardTitle>
                <CardDescription>Department average GPA over last 5 semesters.</CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={performanceData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                        <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis domain={[0, 4]} hide />
                        <Tooltip />
                        <Line type="monotone" dataKey="avgGPA" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function StatCard({ title, value, change, icon: Icon }: { title: string, value: string, change: string, icon: any }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{change}</p>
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
                {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
            </div>
            <div className="grid gap-4 md:grid-cols-7">
                <Skeleton className="col-span-4 h-[400px] rounded-xl" />
                <Skeleton className="col-span-3 h-[400px] rounded-xl" />
            </div>
        </div>
    )
}