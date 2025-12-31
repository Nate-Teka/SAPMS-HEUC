"use client";

import React from "react";
import Link from "next/link";
import { 
  Users, 
  BookOpen, 
  Clock, 
  CalendarDays, 
  FileSpreadsheet, 
  UserPlus, 
  GraduationCap,
  ArrowRight,
  AlertCircle
} from "lucide-react";
import { useGetRegistrarStats } from "@/lib/api/registrar/registrar.hooks";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

export default function RegistrarDashboard() {
  const { data: stats, isLoading, isError } = useGetRegistrarStats();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (isError || !stats) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center gap-4">
        <AlertCircle className="h-10 w-10 text-red-500" />
        <h2 className="text-xl font-semibold">Failed to load dashboard data</h2>
        <p className="text-muted-foreground">Please check your connection or try again later.</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 p-6 animate-in fade-in duration-500">
      
      {/* Header & Welcome */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Registrar Overview</h1>
          <p className="text-muted-foreground">
            Manage enrollment, scheduling, and student records.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="px-3 py-1 text-sm font-medium border-primary/20 bg-primary/5 text-primary">
            {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </Badge>
        </div>
      </div>

      {/* Semester Context Banner */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-100 dark:border-blue-900">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                  {stats.currentSemesterName}
                </h2>
                <Badge className={stats.semesterStatus === "ACTIVE" ? "bg-emerald-500" : "bg-gray-500"}>
                  {stats.semesterStatus}
                </Badge>
              </div>
              <p className="text-blue-700 dark:text-blue-300 text-sm">
                Academic progress tracking is live.
              </p>
            </div>
            
            <div className="flex-1 max-w-md space-y-2">
              <div className="flex justify-between text-sm font-medium text-blue-800 dark:text-blue-200">
                <span>Semester Progress</span>
                <span>{stats.semesterProgressPercentage}%</span>
              </div>
              <Progress value={stats.semesterProgressPercentage} className="h-3 bg-blue-200 dark:bg-blue-800" />
              <p className="text-xs text-right text-blue-600 dark:text-blue-400">
                Based on start and end dates
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard 
          title="Total Enrolled Students" 
          value={stats.totalEnrolledStudents} 
          icon={Users} 
          description="Active students in current semester"
          trend="neutral"
        />
        <StatCard 
          title="Active Course Offerings" 
          value={stats.totalActiveOfferings} 
          icon={BookOpen} 
          description="Classes currently in session"
          trend="neutral"
        />
        <StatCard 
          title="Pending Grades" 
          value={stats.studentsWithPendingGrades} 
          icon={Clock} 
          description="Students awaiting final grades"
          trend="warning" // Highlights in yellow/red if high
        />
      </div>

      {/* Quick Actions Area */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold tracking-tight">Quick Actions</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          
          <QuickActionCard 
            title="Enroll Student"
            description="Register a student for specific courses."
            icon={UserPlus}
            href="/registrar/enroll"
            color="text-emerald-600"
            bgColor="bg-emerald-50 dark:bg-emerald-950/20"
          />

          <QuickActionCard 
            title="Import Schedule"
            description="Upload course offering Excel files."
            icon={FileSpreadsheet}
            href="/registrar/semesters" 
            color="text-blue-600"
            bgColor="bg-blue-50 dark:bg-blue-950/20"
          />

          <QuickActionCard 
            title="Course Schedule"
            description="View and manage active class times."
            icon={CalendarDays}
            href="/registrar/schedule"
            color="text-purple-600"
            bgColor="bg-purple-50 dark:bg-purple-950/20"
          />

          <QuickActionCard 
            title="Student Roster"
            description="View full list of registered students."
            icon={GraduationCap}
            href="/registrar/students"
            color="text-amber-600"
            bgColor="bg-amber-50 dark:bg-amber-950/20"
          />
        </div>
      </div>
    </div>
  );
}

// --- Helper Components ---

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  description, 
  trend 
}: { 
  title: string; 
  value: number; 
  icon: any; 
  description: string;
  trend: "neutral" | "warning";
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className={`h-4 w-4 ${trend === 'warning' && value > 0 ? 'text-amber-500' : 'text-muted-foreground'}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value.toLocaleString()}</div>
        <p className="text-xs text-muted-foreground mt-1">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}

function QuickActionCard({ title, description, icon: Icon, href, color, bgColor }: any) {
  return (
    <Link href={href} className="group">
      <Card className="h-full transition-all duration-200 hover:shadow-md hover:border-primary/20">
        <CardContent className="p-6 flex flex-col items-start gap-4">
          <div className={`p-3 rounded-xl ${bgColor}`}>
            <Icon className={`h-6 w-6 ${color}`} />
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold group-hover:text-primary transition-colors flex items-center gap-2">
              {title}
              <ArrowRight className="h-4 w-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
            </h3>
            <p className="text-sm text-muted-foreground">
              {description}
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-8 p-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
      </div>
      <Skeleton className="h-32 w-full rounded-xl" />
      <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-32 rounded-xl" />
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    </div>
  );
}