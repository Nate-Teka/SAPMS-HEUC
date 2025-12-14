"use client";

import React from "react";
import {
  useGetAcademicHistory,
  useDownloadTranscript,
} from "@/lib/api/student/student.hooks";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  Download,
  GraduationCap,
  CalendarDays,
  BookOpen,
  ChevronDown,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AcademicHistoryPage() {
  const { data: history, isLoading } = useGetAcademicHistory();
  const { mutate: downloadTranscript, isPending: isDownloading } =
    useDownloadTranscript();

  const handleDownload = () => {
    downloadTranscript(undefined, {
      onSuccess: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "My_Transcript.pdf");
        document.body.appendChild(link);
        link.click();
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!history) return <div>No academic record found.</div>;

  return (
    <div className="flex flex-col p-6 space-y-8 w-full animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Academic History
          </h1>
        </div>
        <Button
          onClick={handleDownload}
          disabled={isDownloading}
          variant="outline"
          className="gap-2"
        >
          {isDownloading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          Download Official Transcript
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4" /> Cumulative GPA
            </CardDescription>
            <CardTitle className="text-4xl font-bold text-primary">
              {history.cumulativeGPA?.toFixed(2) || "0.00"}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Total Credits Earned
            </CardDescription>
            <CardTitle className="text-4xl font-bold">
              {history.totalCreditsEarned}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4" /> Semesters Attended
            </CardDescription>
            <CardTitle className="text-4xl font-bold">
              {history.semesters.length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Semester Records</h3>

        <Accordion
          type="multiple"
          className="w-full space-y-4"
          defaultValue={[history.semesters[0]?.semesterId.toString()]}
        >
          {history.semesters.map((sem) => (
            <AccordionItem
              key={sem.semesterId}
              value={sem.semesterId.toString()}
              className="border rounded-lg px-4 bg-card"
            >
              <AccordionTrigger className="hover:no-underline py-4">
                <div className="flex flex-1 items-center justify-between pr-4">
                  <div className="flex items-center gap-4">
                    <span className="font-semibold text-lg">
                      {sem.semesterName}
                    </span>
                    {sem.status === "ACTIVE" ? (
                      <Badge className="bg-emerald-600 hover:bg-emerald-700">
                        Current
                      </Badge>
                    ) : (
                      <Badge
                        variant="secondary"
                        className="text-muted-foreground"
                      >
                        Archived
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-6 text-sm text-muted-foreground hidden md:flex">
                    <div className="flex flex-col items-end">
                      <span className="text-xs uppercase tracking-wider">
                        GPA
                      </span>
                      <span
                        className={`font-bold ${
                          sem.semesterGPA >= 3.0
                            ? "text-primary"
                            : "text-foreground"
                        }`}
                      >
                        {sem.semesterGPA?.toFixed(2) || "-"}
                      </span>
                    </div>
                    <div className="h-8 w-[1px] bg-border mx-2" />
                    <div className="flex flex-col items-end">
                      <span className="text-xs uppercase tracking-wider">
                        Credits
                      </span>
                      <span className="font-bold text-foreground">
                        {sem.semesterCredits}
                      </span>
                    </div>
                  </div>
                </div>
              </AccordionTrigger>

              <AccordionContent className="pb-4">
                <div className="rounded-md border mt-2 overflow-hidden">
                  <Table>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead>Course Code</TableHead>
                        <TableHead>Course Title</TableHead>
                        <TableHead className="text-center">Credits</TableHead>
                        <TableHead className="text-center">Grade</TableHead>
                        <TableHead className="text-right">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sem.courses.map((course) => (
                        <TableRow key={course.enrollmentId}>
                          <TableCell className="font-medium font-mono text-xs">
                            {course.courseCode}
                          </TableCell>
                          <TableCell>{course.courseTitle}</TableCell>
                          <TableCell className="text-center">
                            {course.contactHours}
                          </TableCell>
                          <TableCell className="text-center font-bold">
                            {course.letterGrade ? (
                              <span
                                className={getGradeColor(course.letterGrade)}
                              >
                                {course.letterGrade}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant="outline" className="text-[10px]">
                              {course.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex justify-between items-center mt-4 md:hidden text-sm border-t pt-4">
                  <span>
                    Semester GPA: <strong>{sem.semesterGPA?.toFixed(2)}</strong>
                  </span>
                  <span>
                    Credits: <strong>{sem.semesterCredits}</strong>
                  </span>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}

function getGradeColor(grade: string) {
  if (["A", "A+", "A-"].includes(grade)) return "text-emerald-600";
  if (["B", "B+", "B-"].includes(grade)) return "text-blue-600";
  if (["C", "C+", "C-"].includes(grade)) return "text-amber-600";
  if (["D", "F"].includes(grade)) return "text-red-600";
  return "text-foreground";
}
