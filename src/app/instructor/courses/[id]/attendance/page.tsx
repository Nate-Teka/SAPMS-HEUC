"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  useGetAttendanceSheet,
  useSaveAttendance,
} from "@/lib/api/attendance/attendance.hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Loader2,
  Save,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Check,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function AttendancePage() {
  const params = useParams();
  const router = useRouter();
  const offeringId = Number(params.id);

  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [attendanceData, setAttendanceData] = useState<Record<number, string>>(
    {}
  );
  const [remarksData, setRemarksData] = useState<Record<number, string>>({});

  const { data: sheet, isLoading } = useGetAttendanceSheet(
    offeringId,
    selectedDate
  );
  const { mutate: save, isPending: isSaving } = useSaveAttendance();

  useEffect(() => {
    if (sheet) {
      const statusMap: Record<number, string> = {};
      const remarksMap: Record<number, string> = {};

      sheet.students.forEach((s) => {
        // FIX: Removed '|| "PRESENT"' default. Now defaults to existing status or undefined/empty string
        statusMap[s.studentId] = s.status || "";
        remarksMap[s.studentId] = s.remarks || "";
      });

      setAttendanceData(statusMap);
      setRemarksData(remarksMap);
    }
  }, [sheet]);

  const handleSave = () => {
    const records = Object.entries(attendanceData)
      .filter(([_, status]) => status !== "")
      .map(([studentId, status]) => ({
        studentId: Number(studentId),
        status,
        remarks: remarksData[Number(studentId)],
      }));

    save({
      courseOfferingId: offeringId,
      date: selectedDate,
      records,
    });
  };

  // Stats Calculation
  const stats = Object.values(attendanceData).reduce((acc, status) => {
    if (!status) {
      acc["UNMARKED"] = (acc["UNMARKED"] || 0) + 1;
    } else {
      acc[status] = (acc[status] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  // If data is loading or empty, assume all are unmarked for the stats display
  const totalStudents = sheet?.students.length || 0;
  const unmarkedCount =
    totalStudents - ((stats["PRESENT"] || 0) + (stats["ABSENT"] || 0));

  return (
    <div className="flex flex-col p-8 space-y-8 animate-in fade-in duration-500 w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Class Attendance
            </h1>
            <p className="text-muted-foreground">
              Record student presence for the session.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-card p-2 rounded-lg border border-border shadow-sm">
          <Label className="text-sm font-medium text-muted-foreground pl-2">
            Session Date:
          </Label>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-40 border-0 focus-visible:ring-0 font-medium bg-transparent"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatBadge
          label="Total"
          count={totalStudents}
          className="bg-muted text-foreground border-border"
        />
        <StatBadge
          label="Present"
          count={stats["PRESENT"] || 0}
          className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900"
          icon={<CheckCircle2 className="w-4 h-4" />}
        />
        <StatBadge
          label="Absent"
          count={stats["ABSENT"] || 0}
          className="bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900"
          icon={<XCircle className="w-4 h-4" />}
        />
        <StatBadge
          label="Unmarked"
          count={unmarkedCount}
          className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900"
          icon={<AlertCircle className="w-4 h-4" />}
        />
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <Card className="border-border bg-card">
          <CardHeader className="py-4 border-b border-border bg-muted/40">
            <div className="flex justify-between gap-3 items-center">
              <CardTitle className="text-base font-semibold">
                Student List
              </CardTitle>
              <div className="text-sm">
                {sheet?.sessionId ? (
                  <Badge
                    variant="outline"
                    className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-400 dark:border-blue-900"
                  >
                    Saved
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-muted-foreground">
                    New Session
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {sheet?.students.map((student) => (
                <div
                  key={student.studentId}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 hover:bg-muted/30 transition-colors gap-4"
                >
                  {/* Student Info */}
                  <div className="flex-1 min-w-[200px]">
                    <div className="font-medium text-foreground">
                      {student.studentName}
                    </div>
                    <div className="text-sm text-muted-foreground font-mono">
                      {student.studentIdString}
                    </div>
                  </div>

                  {/* Status Radios */}
                  <div className="flex-1 flex justify-end md:justify-end">
                    <RadioGroup
                      value={attendanceData[student.studentId] || ""}
                      onValueChange={(val) =>
                        setAttendanceData((prev) => ({
                          ...prev,
                          [student.studentId]: val,
                        }))
                      }
                      className="flex items-center gap-3"
                    >
                      <StatusOption
                        studentId={student.studentId}
                        value="PRESENT"
                        label="Present"
                        // FIX: Use peer-data-[state=checked] selectors for visual feedback
                        activeClass="peer-data-[state=checked]:bg-emerald-600 peer-data-[state=checked]:text-white peer-data-[state=checked]:border-emerald-600 dark:peer-data-[state=checked]:bg-emerald-600"
                      />
                      <StatusOption
                        studentId={student.studentId}
                        value="ABSENT"
                        label="Absent"
                        activeClass="peer-data-[state=checked]:bg-red-600 peer-data-[state=checked]:text-white peer-data-[state=checked]:border-red-600 dark:peer-data-[state=checked]:bg-red-600"
                      />
                    </RadioGroup>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end pt-4 pb-12 sticky bottom-0 bg-background/95 backdrop-blur-md p-4 border-t border-border mt-0 z-10">
        <Button
          size="lg"
          onClick={handleSave}
          disabled={isSaving || isLoading}
          className="w-full md:w-auto gap-2 shadow-lg hover:scale-105 transition-transform"
        >
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Save Attendance
        </Button>
      </div>
    </div>
  );
}

// Fixed Stat Component
function StatBadge({ label, count, className, icon }: any) {
  return (
    <div
      className={`flex items-center justify-between p-4 rounded-xl border shadow-sm transition-all hover:shadow-md ${className}`}
    >
      <span className="text-sm font-medium flex items-center gap-2 opacity-90">
        {icon} {label}
      </span>
      <span className="text-2xl font-bold tracking-tight">{count}</span>
    </div>
  );
}

// Updated StatusOption with Indicator Logic
function StatusOption({ studentId, value, label, activeClass }: any) {
  const uniqueId = `status-${studentId}-${value}`;

  return (
    <div className="relative">
      {/* The hidden input - acts as the 'peer' */}
      <RadioGroupItem value={value} id={uniqueId} className="peer sr-only" />

      {/* The visible label - styles itself based on the 'peer' state */}
      <Label
        htmlFor={uniqueId}
        className={`
                    flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border cursor-pointer
                    text-sm font-medium transition-all duration-200 select-none
                    bg-background hover:bg-muted hover:border-muted-foreground/50
                    
                    /* The Indicator Styles */
                    ${activeClass}
                    peer-data-[state=checked]:shadow-md
                    peer-data-[state=checked]:scale-105
                    peer-focus-visible:ring-2 peer-focus-visible:ring-ring
                `}
      >
        {/* Visual Indicator: Only visible when checked */}
        <div className="w-4 h-4 rounded-full border border-current flex items-center justify-center opacity-50 peer-data-[state=checked]:opacity-100 peer-data-[state=checked]:bg-white/20 peer-data-[state=checked]:border-transparent">
          <Check
            className="w-3 h-3 hidden peer-data-[state=checked]:block"
            strokeWidth={3}
          />
        </div>
        {label}
      </Label>
    </div>
  );
}
