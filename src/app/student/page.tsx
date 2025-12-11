"use client";

import React from "react";
import { useGetMyCourses, useGetStudentStats } from "@/lib/api/student/student.hooks";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, BookOpen, User, CalendarDays, ArrowRight } from "lucide-react";
import Link from "next/link";
import GPAStatsCard from "@/components/domain/student/GPAStatsCard";

export default function StudentDashboard() {
  const { data: courses, isLoading: coursesLoading } = useGetMyCourses();
  const { data: stats, isLoading: statsLoading } = useGetStudentStats();

  const isLoading = coursesLoading;

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col p-6 space-y-8 w-full animate-in fade-in duration-500">
      
      {/* 1. Welcome Header */}
      <div className="flex flex-col gap-1 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Student Portal</h1>
        <p className="text-muted-foreground">
          Welcome back! Here is your academic overview for this semester.
        </p>
      </div>

      {/* 2. GPA & Stats Section */}
      <GPAStatsCard stats={stats} isLoading={statsLoading} />

      {/* 3. Course Grid Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold tracking-tight">Active Courses</h2>
        <Badge variant="outline">{courses?.length || 0} Enrolled</Badge>
      </div>

      {/* 4. Course Grid */}
      {courses?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed rounded-xl bg-muted/20">
          <BookOpen className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
          <h3 className="text-lg font-medium">No Active Courses</h3>
          <p className="text-sm text-muted-foreground mt-1">
            You are not currently enrolled in any classes.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses?.map((course) => (
            <Card 
              key={course.enrollmentId}
              className="group flex flex-col justify-between overflow-hidden hover:shadow-md transition-all duration-300 border-border"
            >
              <CardHeader className="bg-muted/30 pb-4 border-b">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="outline" className="bg-background font-mono text-xs">
                    {course.courseCode}
                  </Badge>
                  {course.currentGrade ? (
                     <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200">
                        Current: {course.letterGrade || course.currentGrade}
                     </Badge>
                  ) : (
                     <Badge variant="secondary" className="text-xs">
                        {course.status}
                     </Badge>
                  )}
                </div>
                <h3 className="font-bold text-lg leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                  {course.courseTitle}
                </h3>
              </CardHeader>
              
              <CardContent className="pt-4 grid gap-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-primary/70" />
                  <span>{course.instructorName}</span>
                </div>
                <div className="flex items-center gap-3">
                  <CalendarDays className="w-4 h-4 text-primary/70" />
                  <span>{course.semesterName}</span>
                </div>
                <div className="flex items-center gap-3">
                  <BookOpen className="w-4 h-4 text-primary/70" />
                  <span>{course.sectionName}</span>
                </div>
              </CardContent>

              <CardFooter className="pt-4 border-t bg-muted/5">
                <Link href={`/student/courses/${course.enrollmentId}`} className="w-full">
                    <Button className="w-full gap-2" variant="primary">
                        View Details <ArrowRight className="w-4 h-4" />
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