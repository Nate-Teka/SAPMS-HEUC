"use client";

import React from "react";
import {
  useGetInstructorStats,
  useGetInstructorCourses,
} from "@/lib/api/instructor/instructor.hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  BookOpen,
  Clock,
  AlertCircle,
  CalendarDays,
  GraduationCap,
} from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

export default function AnalyticsDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetInstructorStats();
  const { data: courses, isLoading: coursesLoading } =
    useGetInstructorCourses();

  if (statsLoading || coursesLoading) {
    return (
      <div className="p-8 space-y-4">
        <Skeleton className="h-32 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col p-6 space-y-8 animate-in fade-in duration-500">
      {/* 1. Welcome Section */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Instructor Overview
          </h1>
          <p className="text-muted-foreground mt-1">
            Here is what's happening with your classes today.
          </p>
        </div>
        <Link href="/instructor/courses">
          <Button>View My Courses</Button>
        </Link>
      </div>

      {/* 2. Key Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Students"
          value={stats?.totalStudents || 0}
          icon={Users}
          description="Active across all sections"
        />
        <StatsCard
          title="Active Courses"
          value={stats?.totalCourses || 0}
          icon={BookOpen}
          description="Currently in progress"
        />
        <StatsCard
          title="Weekly Workload"
          value={`${stats?.totalContactHours || 0} Hrs`}
          icon={Clock}
          description="Scheduled contact hours"
        />
        <StatsCard
          title="Pending Grades"
          value={stats?.pendingGrades || 0}
          icon={AlertCircle}
          //removed bg-amber-50, didnt make sense to me
          className={stats?.pendingGrades > 0 ? "border-amber-500 " : ""}
          description="Students needing grades"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        <Card className="md:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5"/> Active Classes Overviews
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {courses?.slice(0, 3).map((course: any) => (
                <div
                  key={course.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 hover:dark:bg-slate-800 transition-colors"
                >
                  <div className="space-y-1">
                    <p className="font-medium leading-none">
                      {course.courseTitle}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {course.sectionName} • {course.courseCode}
                    </p>
                  </div>
                  <Link href={`/instructor/courses/${course.id}`}>
                    <Button variant="outline" size="sm">
                      Manage
                    </Button>
                  </Link>
                </div>
              ))}

              {(courses?.length || 0) > 3 && (
                <Link
                  href="/instructor/courses"
                  className="block text-center text-sm text-blue-600 hover:underline pt-2"
                >
                  View all {courses?.length} courses
                </Link>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" /> Grading Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats?.pendingGrades > 0 ? (
              <div className="text-center py-6">
                <div className="text-4xl font-bold text-amber-600 mb-2">
                  {stats.pendingGrades}
                </div>
                <p className="text-muted-foreground mb-4">
                  Students are waiting for grades.
                </p>
                {/* FIX 2: Changed variant="default" to variant="primary" */}
                <Button variant="primary" className="w-full">
                  Go to Gradebook
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center space-y-3">
                <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium">All Caught Up!</p>
                  <p className="text-sm text-muted-foreground">
                    All enrolled students have been graded.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatsCard({ title, value, icon: Icon, description, className }: any) {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
