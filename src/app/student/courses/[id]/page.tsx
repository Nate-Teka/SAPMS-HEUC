"use client";

import React from "react";
import { useParams } from "next/navigation";
import { useGetStudentCourseDetail } from "@/lib/api/student/student.hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle2,
  XCircle,
  Clock,
  User,
  Loader2,
  AlertCircle,
} from "lucide-react";

export default function StudentCourseDetailPage() {
  const params = useParams();
  const enrollmentId = Number(params.id);
  const { data, isLoading, isError } = useGetStudentCourseDetail(enrollmentId);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex h-[50vh] items-center justify-center flex-col gap-3 text-destructive">
        <AlertCircle className="w-10 h-10" />
        <p>Failed to load course details. Please try again.</p>
      </div>
    );
  }

  const totalClasses = data.attendance.length;
  const presentCount = data.attendance.filter(
    (a) => a.status === "PRESENT"
  ).length;
  const attendancePercentage =
    totalClasses > 0 ? (presentCount / totalClasses) * 100 : 100;

  return (
    <div className="flex flex-col p-6 space-y-6 w-full animate-in fade-in duration-500">
      
      {/* Header Card */}
      <Card className="bg-primary/5 border-primary/10 shadow-sm">
        <CardContent className="pt-6 flex flex-col md:flex-row justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge
                variant="outline"
                className="bg-background text-primary border-primary/20 font-mono"
              >
                {data.courseCode}
              </Badge>
              <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200 shadow-none">
                Active Enrollment
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">
              {data.courseTitle}
            </h1>
            <div className="flex items-center gap-2 text-muted-foreground mt-2 text-sm">
              <User className="w-4 h-4" />
              <span>{data.instructorName}</span>
            </div>
          </div>

          {/* ✅ UPDATED GRADE DISPLAY SECTION */}
          <div className="flex flex-col items-end justify-center min-w-[180px] bg-background/60 p-4 rounded-lg border border-border/60 text-right backdrop-blur-sm">
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">
              Current Grade
            </span>
            
            <div className="flex items-baseline justify-end gap-2">
              {/* Numeric Score */}
              <div className="text-4xl font-bold text-primary">
                {data.totalGrade?.toFixed(1) || "0.0"}
              </div>
              
              {/* Letter Grade (Only shows if backend calculated it) */}
              {data.letterGrade && (
                <div className="text-3xl font-light text-muted-foreground">
                  ({data.letterGrade})
                </div>
              )}
            </div>

            {/* Grade Points */}
            {data.gradePoint !== undefined && (
               <span className="text-xs font-semibold text-emerald-600 mt-1">
                 {data.gradePoint.toFixed(2)} Grade Points
               </span>
            )}
            
            {!data.letterGrade && (
               <span className="text-xs text-muted-foreground mt-1">Total Points</span>
            )}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="grades" className="w-full">
        <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent gap-6">
          <TabsTrigger
            value="grades"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary px-4 py-3 text-muted-foreground transition-all"
          >
            Grades
          </TabsTrigger>
          <TabsTrigger
            value="attendance"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary px-4 py-3 text-muted-foreground transition-all"
          >
            Attendance
          </TabsTrigger>
        </TabsList>

        <TabsContent value="grades" className="mt-6 space-y-4">
          {data.assessments.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed rounded-lg text-muted-foreground">
              No assessments have been assigned yet.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.assessments.map((assessment, i) => (
                <Card
                  key={i}
                  className="overflow-hidden border-border/60 hover:border-primary/30 transition-colors"
                >
                  <CardHeader className="pb-2 bg-muted/30 border-b border-border/50">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-sm">
                        {assessment.assessmentName}
                      </span>
                      <Badge
                        variant="outline"
                        className="text-[10px] bg-background font-normal text-muted-foreground"
                      >
                        {assessment.type}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="flex justify-between items-end mb-3">
                      <div>
                        <div className="text-xs text-muted-foreground mb-0.5">
                          Your Score
                        </div>
                        <div className="text-2xl font-bold">
                          {assessment.scored !== null ? assessment.scored : "-"}
                          <span className="text-sm text-muted-foreground font-normal">
                            {" "}
                            / {assessment.maxScore}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-muted-foreground mb-1">
                          Weight
                        </div>
                        <Badge
                          variant="secondary"
                          className="font-mono text-xs"
                        >
                          {(assessment.weight * 100).toFixed(0)}%
                        </Badge>
                      </div>
                    </div>
                    {assessment.status === "GRADED" &&
                      assessment.scored !== null && (
                        <Progress
                          value={
                            (assessment.scored / assessment.maxScore) * 100
                          }
                          className="h-1.5"
                        />
                      )}
                    {assessment.status === "PENDING" && (
                      <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 p-2 rounded border border-amber-100">
                        <Clock className="w-3 h-3" /> Grading Pending
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="attendance" className="mt-6">
          <div className="grid gap-6 md:grid-cols-[300px_1fr]">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Overview</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div className="text-center py-2">
                  <div
                    className={`text-5xl font-bold mb-2 ${
                      attendancePercentage < 75
                        ? "text-red-500"
                        : "text-emerald-600"
                    }`}
                  >
                    {attendancePercentage.toFixed(0)}%
                  </div>
                  <div className="text-sm text-muted-foreground font-medium">
                    Attendance Rate
                  </div>
                </div>
                <div className="space-y-3 pt-4 border-t">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Present</span>
                    <span className="font-bold text-emerald-600">
                      {presentCount}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Absent</span>
                    <span className="font-bold text-red-500">
                      {totalClasses - presentCount}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Classes</span>
                    <span className="font-bold">{totalClasses}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Log */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Class Log</CardTitle>
              </CardHeader>
              <CardContent>
                {data.attendance.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    No attendance records found.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {data.attendance.map((record, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/10 border border-transparent hover:border-border transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="font-mono text-sm text-muted-foreground">
                            {record.date}
                          </div>
                        </div>
                        <div>
                          {record.status === "PRESENT" ? (
                            <Badge
                              variant="outline"
                              className="text-emerald-600 border-emerald-200 bg-emerald-50 gap-1.5 px-2.5 py-0.5"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Present
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="text-red-600 border-red-200 bg-red-50 gap-1.5 px-2.5 py-0.5"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Absent
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}