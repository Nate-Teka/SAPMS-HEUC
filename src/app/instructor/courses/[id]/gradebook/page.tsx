"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useGetGradebook, useSaveScore } from "@/lib/api/gradebook/gradebook.hooks";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Loader2, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { instructorApi } from "@/lib/api/instructor/instructor.api";
import { toast } from "sonner";


export default function GradebookPage() {
  const params = useParams();
  const router = useRouter();
  const offeringId = Number(params.id);

  const { data: gradebook, isLoading } = useGetGradebook(offeringId);
  const { mutate: saveScore } = useSaveScore();

  // Local state to handle inputs before saving
  const [localScores, setLocalScores] = useState<Record<string, string>>({});

  // Sync DB data to local state when loaded
  useEffect(() => {
    if (gradebook) {
      const initialScores: Record<string, string> = {};
      gradebook.rows.forEach((row) => {
        Object.entries(row.scores).forEach(([assessmentId, score]) => {
          // Key format: "enrollmentId-assessmentId"
          initialScores[`${row.enrollmentId}-${assessmentId}`] = score.toString();
        });
      });
      setLocalScores(initialScores);
    }
  }, [gradebook]);

  const handleInputChange = (enrollmentId: number, assessmentId: number, value: string) => {
    setLocalScores((prev) => ({
      ...prev,
      [`${enrollmentId}-${assessmentId}`]: value,
    }));
  };

  const handleBlur = (enrollmentId: number, assessmentId: number, maxScore: number) => {
    const key = `${enrollmentId}-${assessmentId}`;
    const valueStr = localScores[key];
    
    if (valueStr === "" || valueStr === undefined) return; // Ignore empty

    const value = parseFloat(valueStr);

    // Validation
    if (isNaN(value) || value < 0) {
      toast.error("Invalid Score", { description: "Score must be a positive number." });
      return;
    }
    if (value > maxScore) {
      toast.error("Invalid Score", { description: `Score cannot exceed max of ${maxScore}.` });
      return;
    }

    // Save to Backend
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
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{gradebook.courseName} Gradebook</h1>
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

        </div>
      </div>

      {/* The Grid */}
      <Card className="overflow-hidden border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-muted/50 dark:bg-slate-900/50 text-muted-foreground">
              <tr>
                <th className="p-4 border-b border-r border-border w-[250px] min-w-[200px] sticky left-0 z-20 bg-muted/95 dark:bg-slate-900/95 backdrop-blur-sm shadow-[1px_0_0_0_rgba(0,0,0,0.1)] dark:shadow-[1px_0_0_0_rgba(255,255,255,0.1)]">
                  Student Information
                </th>
                {gradebook.columns.map((col) => (
                  <th key={col.assessmentId} className="p-3 border-b border-r border-border text-center min-w-[120px]">
                    <div className="font-semibold text-foreground">{col.title}</div>
                    <div className="text-xs text-muted-foreground font-normal">
                      Max: {col.maxScore} ({ (col.weight * 100).toFixed(0) }%)
                    </div>
                  </th>
                ))}
                <th className="p-3 border-b border-border text-center w-[100px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-900/20">
                    Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {gradebook.rows.map((row) => (
                <tr key={row.enrollmentId} className="group hover:bg-muted/50 dark:hover:bg-slate-800/50 transition-colors">
                  {/* Sticky Student Name Column */}
                  <td className="p-4 border-r border-border sticky left-0 z-10 bg-background dark:bg-slate-950 group-hover:bg-muted/50 dark:group-hover:bg-slate-800/50 transition-colors">
                    <div className="font-medium text-foreground">{row.fullName}</div>
                    <div className="text-xs text-muted-foreground font-mono">{row.studentIdString}</div>
                  </td>

                  {/* Dynamic Score Inputs */}
                  {gradebook.columns.map((col) => {
                    const key = `${row.enrollmentId}-${col.assessmentId}`;
                    return (
                      <td key={col.assessmentId} className="p-2 border-r border-border text-center">
                        <Input
                          type="number"
                          className="w-20 mx-auto text-center h-9 
                                   bg-background dark:bg-slate-900 
                                   border-input focus:ring-2 focus:ring-primary/20 focus:border-primary
                                   transition-all"
                          value={localScores[key] || ""}
                          placeholder="-"
                          onChange={(e) => handleInputChange(row.enrollmentId, col.assessmentId, e.target.value)}
                          onBlur={() => handleBlur(row.enrollmentId, col.assessmentId, col.maxScore)}
                        />
                      </td>
                    );
                  })}

                  {/* Total Calculation (Read Only) */}
                  <td className="p-4 text-center font-bold text-foreground bg-blue-50/30 dark:bg-blue-900/10">
                    {/* Calculate sum on the fly from local inputs */}
                    {(() => {
                        let total = 0;
                        let hasScore = false;
                        gradebook.columns.forEach(col => {
                            const val = parseFloat(localScores[`${row.enrollmentId}-${col.assessmentId}`] || "0");
                            if (!isNaN(val)) {
                                total += val;
                                if(localScores[`${row.enrollmentId}-${col.assessmentId}`]) hasScore = true;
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
    </div>
  );
}