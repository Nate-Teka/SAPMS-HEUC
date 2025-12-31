"use client";

import React from "react";
import {
  useGetInstructorStats,
  useGetInstructorCourses,
} from "@/lib/api/instructor/instructor.hooks";
import { useGetInstructorSchedule } from "@/lib/api/schedule/schedule.hooks";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  BookOpen,
  Clock,
  AlertCircle,
  CalendarDays,
  GraduationCap,
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
  MoreHorizontal,
  ChevronRight,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";

export default function InstructorDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetInstructorStats();
  const { data: courses, isLoading: coursesLoading } =
    useGetInstructorCourses();
  const { data: schedule, isLoading: scheduleLoading } =
    useGetInstructorSchedule();

  if (statsLoading || coursesLoading) {
    return (
      <div className="flex flex-col p-8 space-y-8 w-full h-full">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-7 gap-6 h-64">
          <Skeleton className="md:col-span-4 h-full" />
          <Skeleton className="md:col-span-3 h-full" />
        </div>
      </div>
    );
  }

  return (
    <ScrollArea  className="h-[calc(100vh-64px)] w-full">
    <div className="flex flex-col p-6 md:p-8 space-y-8 animate-in fade-in duration-500 min-h-screen bg-background/50">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <LayoutDashboard className="h-8 w-8 text-primary" />
            Instructor Overview
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Welcome back. Here is what is happening with your classes today.
          </p>
        </div>
        <Link href="/instructor/courses">
          <Button className="gap-2 shadow-sm">
            View All Courses <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Students"
          value={stats?.totalStudents || 0}
          icon={Users}
          description="Active across all sections"
          color="blue"
        />
        <StatsCard
          title="Active Courses"
          value={stats?.totalCourses || 0}
          icon={BookOpen}
          description="Currently in progress"
          color="emerald"
        />
        <StatsCard
          title="Weekly Load"
          value={`${stats?.totalContactHours || 0}`}
          unit="Hrs"
          icon={Clock}
          description="Scheduled contact hours"
          color="purple"
        />
        <StatsCard
          title="Pending Grades"
          value={stats?.pendingGrades || 0}
          icon={AlertCircle}
          description="Assessments needing review"
          color="amber"
          alert={stats?.pendingGrades > 0}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-10">
        <Card className="md:col-span-4 flex flex-col border-border shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                <CalendarDays className="h-5 w-5" />
              </div>
              Active Classes Overview
            </CardTitle>
            <CardDescription>
              Your most recently active sections.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            <div className="space-y-4">
              {courses?.slice(0, 3).map((course: any) => (
                <div
                  key={course.id}
                  className="group flex items-center justify-between p-4 border rounded-xl hover:bg-muted/50 hover:border-primary/20 transition-all duration-200"
                >
                  <div className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-500 border border-slate-200 dark:border-slate-700">
                      {course.courseCode.substring(0, 2)}
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold leading-none group-hover:text-primary transition-colors">
                        {course.courseTitle}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Badge
                          variant="outline"
                          className="text-[10px] h-5 px-1.5 font-normal"
                        >
                          {course.courseCode}
                        </Badge>
                        <span>•</span>
                        <span>{course.sectionName}</span>
                      </div>
                    </div>
                  </div>
                  <Link href={`/instructor/courses/${course.id}`}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="gap-1 text-muted-foreground hover:text-foreground"
                    >
                      Manage <ChevronRight className="h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              ))}

              {(!courses || courses.length === 0) && (
                <div className="text-center py-10 text-muted-foreground">
                  No active courses found.
                </div>
              )}
            </div>
          </CardContent>
          <CardFooter className="border-t bg-muted/20 py-3">
            {(courses?.length || 0) > 3 && (
              <Link href="/instructor/courses" className="w-full">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-xs text-muted-foreground hover:text-primary"
                >
                  View all {courses?.length} courses
                </Button>
              </Link>
            )}
          </CardFooter>
        </Card>

        <Card className="md:col-span-3 flex flex-col border-border shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg text-orange-600 dark:text-orange-400">
                <GraduationCap className="h-5 w-5" />
              </div>
              Grading Status
            </CardTitle>
            <CardDescription>
              Pending actions for your gradebooks.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center">
            {stats?.pendingGrades > 0 ? (
              <div className="text-center py-6 space-y-4">
                <div className="relative inline-block">
                  <div className="text-6xl font-extrabold text-amber-600 dark:text-amber-500">
                    {stats.pendingGrades}
                  </div>
                  <span className="absolute -top-2 -right-4 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-500"></span>
                  </span>
                </div>
                <div>
                  <h3 className="font-medium text-foreground">
                    Pending Grades
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Students submitted work waiting for review.
                  </p>
                </div>
                <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white shadow-md">
                  Go to Gradebook
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-900/20 flex items-center justify-center mb-2">
                  <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-500" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold text-emerald-700 dark:text-emerald-400">
                    All Caught Up!
                  </h3>
                  <p className="text-sm text-muted-foreground px-6">
                    Great job! You have no pending grades to review at this
                    time.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-3 flex flex-col border-border shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg text-blue-600 dark:text-blue-400">
                <CalendarDays className="h-5 w-5" />
              </div>
              Today's Schedule
            </CardTitle>
            <CardDescription>Quick view of your classes today.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            {scheduleLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ) : (
              <div className="space-y-3">
                {(() => {
                  const today = new Date()
                    .toLocaleDateString("en-US", { weekday: "long" })
                    .toUpperCase();
                  const todaysClasses =
                    schedule?.filter((e) => e.dayOfWeek === today) || [];
                  if (todaysClasses.length > 0) {
                    return todaysClasses.map((cls, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 border rounded-lg bg-muted/20"
                      >
                        <div>
                          <div className="font-semibold text-sm">
                            {cls.courseCode}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {cls.startTime.slice(0, 5)} -{" "}
                            {cls.endTime.slice(0, 5)}
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {cls.room || "TBA"}
                        </div>
                      </div>
                    ));
                  } else {
                    return (
                      <div className="text-center py-6 text-muted-foreground">
                        No classes scheduled for today.
                      </div>
                    );
                  }
                })()}
              </div>
            )}
          </CardContent>
          <CardFooter className="border-t bg-muted/20 py-3">
            <Link href="/instructor/schedule" className="w-full">
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-xs text-muted-foreground hover:text-primary"
              >
                View Full Schedule
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
    </ScrollArea>
  );
}

function StatsCard({
  title,
  value,
  unit,
  icon: Icon,
  description,
  color,
  alert,
}: any) {
  const colorStyles = {
    blue: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 border-l-blue-500",
    emerald:
      "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border-l-emerald-500",
    purple:
      "text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20 border-l-purple-500",
    amber:
      "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border-l-amber-500",
  };

  // @ts-ignore
  const activeStyle = colorStyles[color] || colorStyles.blue;
  const borderClass = `border-l-4 ${activeStyle.split(" ").pop()}`;

  return (
    <Card
      className={`border shadow-sm overflow-hidden ${
        alert ? "ring-2 ring-amber-500/20" : ""
      } ${borderClass}`}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className={`h-4 w-4 ${activeStyle.split(" ")[0]}`} />
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-1">
          <div className="text-2xl font-bold">{value}</div>
          {unit && (
            <span className="text-sm font-medium text-muted-foreground">
              {unit}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}
