"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  useGetGradebook,
  useSaveScore,
} from "@/lib/api/gradebook/gradebook.hooks";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Loader2,
  Download,
  CheckCircle,
  Lock,
  FileEdit,
  GraduationCap,
  Users,
  ScrollText,
  Calculator,
  Search,
  AlertCircle,
  Eye, // 1. Added Eye icon for "View Only" badge
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { instructorApi } from "@/lib/api/instructor/instructor.api";
import {
  useSubmitFinalGrades,
  useGetInstructorCourses,
} from "@/lib/api/instructor/instructor.hooks";
import { RequestGradeChangeDialog } from "@/components/domain/gradebook/RequestGradeChangeDialog";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";

export default function GradebookPage() {
  const params = useParams();
  const router = useRouter();
  const offeringId = Number(params.id);

  // Data Fetching
  // 2. We verify if the logged-in user is the instructor for THIS course
  const { data: courses, isLoading: isLoadingCourses } = useGetInstructorCourses();
  const currentCourse = courses?.find((c) => c.id === offeringId);
  
  const { data: gradebook, isLoading } = useGetGradebook(offeringId);
  const { mutate: submitGrades, isPending: isSubmitting } = useSubmitFinalGrades();
  const { mutate: saveScore } = useSaveScore();

  // State
  const [localScores, setLocalScores] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [requestData, setRequestData] = React.useState<{
    enrollmentId: number;
    assessmentId: number;
    studentName: string;
    assessmentName: string;
    currentScore: number;
    maxScore: number;
  } | null>(null);

  // --- 3. Permissions Logic ---
  const isArchived = gradebook?.semesterStatus === "ARCHIVED";
  
  // If the course list is loaded, and this course ID is NOT in it, 
  // it means the user is a Dept Head (or Admin) viewing someone else's gradebook.
  const isInstructor = !!currentCourse;
  
  // READ ONLY IF: Semester is Archived OR User is NOT the Instructor
  // We check !isLoadingCourses to avoid locking it briefly while the list loads
  const isReadOnly = isArchived || (!isInstructor && !isLoadingCourses);

  // -- Handlers --

  const handleSubmitGrades = () => {
    if (!window.confirm("Are you sure you want to submit final grades?"))
      return;

    submitGrades(offeringId, {
      onSuccess: () => toast.success("Final grades submitted successfully"),
      onError: () => toast.error("Could not submit grades"),
    });
  };

  useEffect(() => {
    if (gradebook) {
      const initialScores: Record<string, string> = {};
      gradebook.rows.forEach((row: any) => {
        Object.entries(row.scores).forEach(([assessmentId, score]) => {
          initialScores[`${row.enrollmentId}-${assessmentId}`] = String(score);
        });
      });
      setLocalScores(initialScores);
    }
  }, [gradebook]);

  const handleInputChange = (
    enrollmentId: number,
    assessmentId: number,
    value: string
  ) => {
    setLocalScores((prev) => ({
      ...prev,
      [`${enrollmentId}-${assessmentId}`]: value,
    }));
  };

  const handleBlur = (
    enrollmentId: number,
    assessmentId: number,
    maxScore: number
  ) => {
    // 4. Prevent saving if Read Only
    if (isReadOnly) return;

    const key = `${enrollmentId}-${assessmentId}`;
    const valueStr = localScores[key];

    if (valueStr === "" || valueStr === undefined) return;

    const value = parseFloat(valueStr);
    if (isNaN(value) || value < 0) {
      toast.error("Invalid Score", { description: "Must be a positive number" });
      return;
    }
    if (value > maxScore) {
      toast.error("Invalid Score", { description: `Max score is ${maxScore}` });
      return;
    }

    saveScore({ enrollmentId, assessmentId, score: value });
  };

  // --- Calculate At Risk Students Logic ---
  const atRiskCount = useMemo(() => {
    if (!gradebook) return 0;
    return gradebook.rows.reduce((count: number, row: any) => {
      let total = 0;
      let hasScore = false;
      gradebook.columns.forEach((col: any) => {
        const val = parseFloat(localScores[`${row.enrollmentId}-${col.assessmentId}`] || "0");
        if (!isNaN(val)) {
          total += val;
          if (localScores[`${row.enrollmentId}-${col.assessmentId}`]) hasScore = true;
        }
      });
      return (hasScore && total < 50) ? count + 1 : count;
    }, 0);
  }, [gradebook, localScores]);


  // -- Loading State --
  if (isLoading) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-2">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground animate-pulse">Loading Gradebook...</p>
      </div>
    );
  }

  if (!gradebook) return <div className="p-8 text-center text-muted-foreground">Course not found.</div>;

  const filteredRows = gradebook.rows.filter((row: any) =>
    row.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    row.studentIdString.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-full w-full flex-col space-y-6 p-6 animate-in fade-in duration-500">
      
      {/* --- TOP BAR: Title & Actions --- */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" className="h-9 w-9 shrink-0 rounded-full" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-foreground md:text-2xl">
                {gradebook.courseName}
              </h1>
              {/* 5. Show Badge if current user is NOT instructor (Dept Head View) */}
              {isReadOnly && !isArchived && (
                 <Badge variant="secondary" className="flex items-center gap-1 bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400">
                    <Eye className="h-3 w-3" /> View Only
                 </Badge>
              )}
              {/* Show Year Badge if available (and user is instructor so we have course details) */}
              {currentCourse && (
                <Badge variant="secondary" className="hidden md:flex items-center gap-1 rounded-sm px-2 font-normal text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-300">
                  <GraduationCap className="h-3 w-3" />
                  {currentCourse.sectionYearLevel ? `Year ${currentCourse.sectionYearLevel}` : "Year TBD"}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              {gradebook.sectionName}
              <span className="hidden md:inline">•</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
           {/* Search Input */}
           <div className="relative hidden md:block w-64 mr-2">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search student..."
              className="pl-9 h-9 bg-background/50 border-muted-foreground/20 focus-visible:ring-primary/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            className="h-9 border-dashed"
            onClick={() => instructorApi.downloadGradeReport(offeringId)}
          >
            <Download className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
            Export
          </Button>
          
          {/* 6. Only show Submit button if user IS INSTRUCTOR and NOT ARCHIVED */}
          {isInstructor && !isArchived && (
            <>
              <Separator orientation="vertical" className="h-6 mx-1" />
              <Button
                onClick={handleSubmitGrades}
                disabled={isSubmitting}
                size="sm"
                className="bg-primary text-primary-foreground shadow-md hover:bg-primary/90 h-9"
              >
                {isSubmitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" />
                ) : (
                  <CheckCircle className="w-3.5 h-3.5 mr-2" />
                )}
                Submit Grades
              </Button>
            </>
          )}
          
          {/* Show "Finalized" button if archived (for everyone) */}
          {isArchived && (
             <Button disabled size="sm" className="bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-100 h-9">
                <Lock className="w-3.5 h-3.5 mr-2" /> Finalized
             </Button>
          )}
        </div>
      </div>

      {/* --- STATS BAR --- */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {/* ... (Stats Cards remain unchanged) ... */}
        <Card className="flex items-center gap-3 p-3 shadow-sm border-muted-foreground/10 bg-card/50">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Students</p>
            <p className="text-lg font-bold text-foreground">{gradebook.rows.length}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-3 p-3 shadow-sm border-muted-foreground/10 bg-card/50">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
            <ScrollText className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Assessments</p>
            <p className="text-lg font-bold text-foreground">{gradebook.columns.length}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-3 p-3 shadow-sm border-muted-foreground/10 bg-card/50">
           <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
            <Calculator className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Total Weight</p>
            <p className="text-lg font-bold text-foreground">
               {gradebook.columns.reduce((acc: number, col: any) => acc + (col.weight * 100), 0).toFixed(0)}%
            </p>
          </div>
        </Card>

        <Card className="flex items-center gap-3 p-3 shadow-sm border-muted-foreground/10 bg-card/50">
           <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
            <AlertCircle className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">At Risk</p>
            <p className="text-lg font-bold text-foreground">
               {atRiskCount} <span className="text-xs font-normal text-muted-foreground">students</span>
            </p>
          </div>
        </Card>
      </div>

      {isArchived && (
        <div className="flex items-center justify-center rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-400">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4" />
            <span className="text-sm font-semibold">Grades Locked</span>
          </div>
        </div>
      )}

      {/* --- THE GRADEBOOK TABLE --- */}
      <Card className="flex-1 overflow-hidden border-border bg-background shadow-md">
        <div className="relative h-full overflow-auto">
          <table className="w-full text-sm border-collapse">
            
            {/* Table Header */}
            <thead className="sticky top-0 z-40 bg-background/95 backdrop-blur-md">
              <tr className="border-b border-border shadow-sm">
                <th className="sticky left-0 z-50 min-w-[220px] max-w-[220px] border-r border-border bg-background/95 p-4 text-left font-semibold text-foreground backdrop-blur-md">
                   Student
                </th>
                {gradebook.columns.map((col: any) => (
                  <th
                    key={col.assessmentId}
                    className="min-w-[110px] p-3 text-center"
                  >
                    <div className="flex flex-col items-center justify-center gap-0.5">
                      <span className="font-medium text-foreground text-xs uppercase tracking-wide">
                        {col.title}
                      </span>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground font-mono">
                        Max: {col.maxScore}
                      </span>
                    </div>
                  </th>
                ))}
                <th className="sticky right-0 z-40 w-[100px] border-l border-border bg-blue-50/80 p-3 text-center font-bold text-blue-700 dark:bg-blue-950/50 dark:text-blue-400 backdrop-blur-md">
                  Total
                </th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-border/50">
              {filteredRows.map((row: any) => (
                <tr
                  key={row.enrollmentId}
                  className="group transition-colors hover:bg-muted/40"
                >
                  {/* Student Name Column (Sticky Left) */}
                  <td className="sticky left-0 z-30 border-r border-border bg-background p-3 transition-colors group-hover:bg-muted/40 group-hover:text-primary">
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">{row.fullName}</span>
                      <span className="text-xs text-muted-foreground font-mono">{row.studentIdString}</span>
                    </div>
                  </td>

                  {/* Input Columns */}
                  {gradebook.columns.map((col: any) => {
                    const key = `${row.enrollmentId}-${col.assessmentId}`;
                    const currentVal = localScores[key];

                    return (
                      <td
                        key={col.assessmentId}
                        className="relative p-0 text-center align-middle"
                      >
                        <div className="group/cell relative flex h-full w-full items-center justify-center p-1">
                          
                          {/* Modern Ghost Input */}
                          <Input
                            type="number"
                            // 7. Apply Read Only to Inputs
                            disabled={isReadOnly}
                            className={`h-9 w-20 border-transparent bg-transparent text-center font-mono shadow-none transition-all
                              ${!isReadOnly ? "hover:border-input hover:bg-background focus:border-primary focus:bg-background focus:ring-2 focus:ring-primary/10" : "cursor-default"}
                              ${!currentVal ? "text-muted-foreground/40" : "text-foreground font-medium"}
                              ${isArchived ? "cursor-not-allowed opacity-70" : ""}
                            `}
                            value={currentVal || ""}
                            placeholder={isReadOnly && !currentVal ? "-" : "-"}
                            onChange={(e) =>
                              handleInputChange(
                                row.enrollmentId,
                                col.assessmentId,
                                e.target.value
                              )
                            }
                            onBlur={() =>
                              handleBlur(
                                row.enrollmentId,
                                col.assessmentId,
                                col.maxScore
                              )
                            }
                          />

                          {/* Request Change Button (Archived Mode Only AND Instructor Only) */}
                          {isArchived && isInstructor && (
                            <button
                              onClick={() =>
                                setRequestData({
                                  enrollmentId: row.enrollmentId,
                                  assessmentId: col.assessmentId,
                                  studentName: row.fullName,
                                  assessmentName: col.title,
                                  currentScore: parseFloat(currentVal || "0"),
                                  maxScore: col.maxScore,
                                })
                              }
                              className="absolute right-1 top-1/2 -translate-y-1/2 translate-x-2 opacity-0 transition-all duration-200 group-hover/cell:translate-x-0 group-hover/cell:opacity-100"
                            >
                              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-background shadow-sm border border-border hover:text-primary hover:border-primary">
                                <FileEdit className="h-3 w-3" />
                              </div>
                            </button>
                          )}
                        </div>
                      </td>
                    );
                  })}

                  {/* Total Column (Sticky Right) */}
                  <td className="sticky right-0 z-20 border-l border-border bg-blue-50/30 p-3 text-center font-mono font-bold text-foreground dark:bg-blue-900/10">
                      {(() => {
                      let total = 0;
                      let hasScore = false;
                      gradebook.columns.forEach((col: any) => {
                        const val = parseFloat(
                          localScores[`${row.enrollmentId}-${col.assessmentId}`] || "0"
                        );
                        if (!isNaN(val)) {
                          total += val;
                          if (localScores[`${row.enrollmentId}-${col.assessmentId}`]) hasScore = true;
                        }
                      });
                      
                      const isLow = hasScore && total < 50; 
                      return (
                        <span className={isLow ? "text-red-600 dark:text-red-400" : "text-blue-700 dark:text-blue-400"}>
                            {hasScore ? total.toFixed(1) : "-"}
                        </span>
                      );
                    })()}
                  </td>
                </tr>
              ))}
              
              {filteredRows.length === 0 && (
                <tr>
                   <td colSpan={gradebook.columns.length + 2} className="h-24 text-center text-muted-foreground">
                      No students found matching "{searchQuery}"
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Dialog (Only triggered by Instructor) */}
      {requestData && (
        <RequestGradeChangeDialog
          open={!!requestData}
          onOpenChange={(open) => !open && setRequestData(null)}
          data={requestData}
        />
      )}
    </div>
  );
}