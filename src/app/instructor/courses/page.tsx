"use client";

import React from "react";
import { useGetInstructorCourses } from "@/lib/api/instructor/instructor.hooks";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  CalendarDays,
  Users,
  ArrowRight,
  Loader2,
  GraduationCap,
  ClipboardCheck,
  MoreHorizontal
} from "lucide-react";
import Link from "next/link";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function InstructorDashboard() {
  const { data: courses, isLoading, isError } = useGetInstructorCourses();

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-[40vh] items-center justify-center flex-col gap-4 text-center">
        <div className="p-4 rounded-full bg-red-50 dark:bg-red-900/20 text-red-500">
            <MoreHorizontal className="h-8 w-8" />
        </div>
        <div className="text-muted-foreground max-w-sm">
            <h3 className="font-semibold text-lg text-foreground">Unable to load courses</h3>
            <p className="text-sm mt-1">Please check your connection or try refreshing the page.</p>
        </div>
      </div>
    );
  }

  const getStatusStyles = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800/50";
      case "PLANNED":
        return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800/50";
      case "CLOSED":
        return "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400";
    }
  };

  return (
    <div className="flex flex-col p-8 space-y-8 animate-in fade-in duration-500 w-full">
      
      {/* Header Section */}
      <div className="flex flex-col gap-1 border-b dark:border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          My Courses
        </h1>
        <p className="text-muted-foreground">
          Managing <span className="font-medium text-foreground">{courses?.length || 0}</span> active classes for this semester.
        </p>
      </div>

      {/* Content Grid */}
      {courses?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed rounded-xl bg-slate-50/50 dark:bg-slate-900/50 dark:border-slate-800">
          <BookOpen className="h-10 w-10 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground">No courses found</h3>
          <p className="text-muted-foreground text-sm">You haven't been assigned any courses yet.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          {courses?.map((course) => (
            <Card
              key={course.id}
              className="group flex flex-col justify-between overflow-hidden border-border bg-card hover:border-primary/50 hover:shadow-lg transition-all duration-300 ease-in-out dark:hover:border-primary/50"
            >
              <div>
                <CardHeader className="pb-3 bg-muted/30 border-b border-border">
                  <div className="flex justify-between items-start mb-3">
                    <Badge
                      variant="outline"
                      className="bg-background text-muted-foreground border-border shadow-sm font-mono tracking-tight"
                    >
                      {course.courseCode}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={`${getStatusStyles(course.status)} border px-2.5 py-0.5 transition-colors`}
                    >
                      {course.status}
                    </Badge>
                  </div>
                  <h3 className="font-bold text-lg leading-tight text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                    {course.courseTitle}
                  </h3>
                </CardHeader>

                <CardContent className="pt-4 pb-2">
                  <div className="grid gap-3 text-sm text-muted-foreground">
                    
                    {/* --- DISTINCT YEAR LEVEL INDICATOR --- */}
                    {/* This tells the instructor WHICH 'Section 1' this is (Year 1 vs Year 2) */}
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded-md bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400">
                        <GraduationCap className="h-4 w-4" />
                      </div>
                      <span className="font-semibold text-foreground">
                        {course.sectionYearLevel ? `Year ${course.sectionYearLevel}` : "Year TBD"}
                      </span>
                    </div>

                    {/* Section Name */}
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded-md bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                        <Users className="h-4 w-4" />
                      </div>
                      <span className="font-medium">{course.sectionName}</span>
                    </div>
                    
                    {/* Semester */}
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded-md bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400">
                        <CalendarDays className="h-4 w-4" />
                      </div>
                      <span>{course.semesterName}</span>
                    </div>

                    {/* Credits */}
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded-md bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400">
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <span>{course.contactHours} Contact Hours</span>
                    </div>
                  </div>
                </CardContent>
              </div>

              <CardFooter className="flex flex-col gap-3 pt-4 pb-4 px-4 border-t border-border bg-muted/10">
                <div className="grid grid-cols-2 gap-2 w-full">
                    {/* Attendance Button */}
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link href={`/instructor/courses/${course.id}/attendance`} className="w-full">
                                    <Button variant="outline" className="w-full gap-2 bg-background hover:bg-muted text-foreground border-border">
                                        <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
                                        <span className="hidden sm:inline">Attendance</span>
                                    </Button>
                                </Link>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Take Attendance</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>

                    {/* Gradebook Button */}
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link href={`/instructor/courses/${course.id}/gradebook`} className="w-full">
                                    <Button variant="outline" className="w-full gap-2 bg-background hover:bg-muted text-foreground border-border">
                                        <GraduationCap className="h-4 w-4 text-muted-foreground" />
                                        <span className="hidden sm:inline">Grades</span>
                                    </Button>
                                </Link>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Open Gradebook</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>

                {/* Primary Class List Button */}
                <Link href={`/instructor/courses/${course.id}`} className="w-full">
                  <Button className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all active:scale-[0.98]">
                    Manage Students <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}