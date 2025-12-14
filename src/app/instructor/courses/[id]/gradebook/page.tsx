"use client";

import React, { useState, useEffect } from "react";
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
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { instructorApi } from "@/lib/api/instructor/instructor.api";
import { useSubmitFinalGrades } from "@/lib/api/instructor/instructor.hooks";
import { RequestGradeChangeDialog } from "@/components/domain/gradebook/RequestGradeChangeDialog";
import { toast } from "sonner";

export default function GradebookPage() {
  const params = useParams();
  const router = useRouter();
  const offeringId = Number(params.id);

  const { data: gradebook, isLoading } = useGetGradebook(offeringId);
  const { mutate: submitGrades, isPending: isSubmitting } =
    useSubmitFinalGrades();
  const { mutate: saveScore } = useSaveScore();
  const [localScores, setLocalScores] = useState<Record<string, string>>({});

  const isArchived = gradebook?.semesterStatus === "ARCHIVED";

  const [requestData, setRequestData] = React.useState<{
    enrollmentId: number;
    assessmentId: number;
    studentName: string;
    assessmentName: string;
    currentScore: number;
    maxScore: number;
  } | null>(null);

  const handleSubmitGrades = () => {
    if (!window.confirm("Are you sure you want to submit final grades?"))
      return;

    submitGrades(offeringId, {
      onSuccess: () => toast.success("Final grades submitted"),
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
    if (isArchived) return;

    const key = `${enrollmentId}-${assessmentId}`;
    const valueStr = localScores[key];

    if (valueStr === "" || valueStr === undefined) return; // Ignore empty

    const value = parseFloat(valueStr);

    if (isNaN(value) || value < 0) {
      toast.error("Invalid Score", {
        description: "Score must be a positive number.",
      });
      return;
    }
    if (value > maxScore) {
      toast.error("Invalid Score", {
        description: `Score cannot exceed max of ${maxScore}.`,
      });
      return;
    }

    saveScore({
      enrollmentId,
      assessmentId,
      score: value,
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!gradebook) return <div>Course not found.</div>;

  return (
    <div className="w-full flex flex-col p-6 space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {gradebook.courseName} Gradebook
            </h1>
            <p className="text-muted-foreground">
              {gradebook.sectionName} • {gradebook.rows.length} Students
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="text-sm py-1 px-3 bg-background">
            Columns: {gradebook.columns.length}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => instructorApi.downloadGradeReport(offeringId)}
          >
            <Download className="h-4 w-4 mr-2" />
            Download Report
          </Button>
          <Button
            onClick={handleSubmitGrades}
            disabled={isSubmitting || isArchived}
            className={
              isArchived
                ? "opacity-50 cursor-not-allowed"
                : "bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
            }
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isArchived ? (
              <Lock className="w-4 h-4" />
            ) : (
              <CheckCircle className="w-4 h-4" />
            )}
            {isArchived ? "Grades Locked" : "Submit Final Grades"}
          </Button>
        </div>
      </div>

      {isArchived && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-md flex items-center gap-3">
          <Lock className="h-5 w-5 text-amber-600" />
          <div>
            <p className="text-sm font-medium text-amber-800">Read-Only Mode</p>
            <p className="text-xs text-amber-700">
              This semester is archived. Grades cannot be modified directly.
              <span className="font-semibold ml-1">
                Click the edit icon inside a cell to request a change.
              </span>
            </p>
          </div>
        </div>
      )}

      <Card className="overflow-hidden border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-muted/50 dark:bg-slate-900/50 text-muted-foreground">
              <tr>
                <th className="p-4 border-b border-r border-border w-[250px] min-w-[200px] sticky left-0 z-20 bg-muted/95 dark:bg-slate-900/95 backdrop-blur-sm shadow-[1px_0_0_0_rgba(0,0,0,0.1)] dark:shadow-[1px_0_0_0_rgba(255,255,255,0.1)]">
                  Student Information
                </th>
                {gradebook.columns.map((col: any) => (
                  <th
                    key={col.assessmentId}
                    className="p-3 border-b border-r border-border text-center min-w-[120px]"
                  >
                    <div className="font-semibold text-foreground">
                      {col.title}
                    </div>
                    <div className="text-xs text-muted-foreground font-normal">
                      Max: {col.maxScore} ({(col.weight * 100).toFixed(0)}%)
                    </div>
                  </th>
                ))}
                <th className="p-3 border-b border-border text-center w-[100px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-900/20">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {gradebook.rows.map((row: any) => (
                <tr
                  key={row.enrollmentId}
                  className="group hover:bg-muted/50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <td className="p-4 border-r border-border sticky left-0 z-10 bg-background dark:bg-slate-950 group-hover:bg-muted/50 dark:group-hover:bg-slate-800/50 transition-colors">
                    <div className="font-medium text-foreground">
                      {row.fullName}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">
                      {row.studentIdString}
                    </div>
                  </td>

                  {gradebook.columns.map((col: any) => {
                    const key = `${row.enrollmentId}-${col.assessmentId}`;
                    const currentVal = localScores[key];

                    return (
                      <td
                        key={col.assessmentId}
                        className="p-2 border-r border-border text-center relative group/cell"
                      >
                        <div className="flex items-center justify-center relative w-full">
                          <Input
                            type="number"
                            disabled={isArchived}
                            className={`w-20 text-center h-9 
                                     bg-background dark:bg-slate-900 
                                     border-input focus:ring-2 focus:ring-primary/20 focus:border-primary
                                     transition-all ${
                                       isArchived
                                         ? "opacity-70 bg-muted/50 text-muted-foreground cursor-not-allowed"
                                         : ""
                                     }`}
                            value={currentVal || ""}
                            placeholder={isArchived ? "" : "-"}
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

                          {isArchived && (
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
                              className="absolute -right-2 top-1/2 -translate-y-1/2 translate-x-full opacity-0 group-hover/cell:opacity-100 transition-all 
                                         text-muted-foreground hover:text-primary bg-background shadow-md border rounded-full p-2 z-10"
                              title="Request Grade Change"
                            >
                              <FileEdit className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    );
                  })}

                  <td className="p-4 text-center font-bold text-foreground bg-blue-50/30 dark:bg-blue-900/10">
                    {(() => {
                      let total = 0;
                      let hasScore = false;
                      gradebook.columns.forEach((col: any) => {
                        const val = parseFloat(
                          localScores[
                            `${row.enrollmentId}-${col.assessmentId}`
                          ] || "0"
                        );
                        if (!isNaN(val)) {
                          total += val;
                          if (
                            localScores[
                              `${row.enrollmentId}-${col.assessmentId}`
                            ]
                          )
                            hasScore = true;
                        }
                      });
                      return hasScore ? total.toFixed(1) : "-";
                    })()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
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
