"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  useGetAttendanceSheet,
  useSaveAttendance,
} from "@/lib/api/attendance/attendance.hooks";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card";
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
  Calendar,
  Search,
  Users,
  CheckSquare,
  MoreHorizontal
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";

export default function AttendancePage() {
  const params = useParams();
  const router = useRouter();
  const offeringId = Number(params.id);

  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [attendanceData, setAttendanceData] = useState<Record<number, string>>({});
  const [remarksData, setRemarksData] = useState<Record<number, string>>({});
  const [searchQuery, setSearchQuery] = useState("");

  const { data: sheet, isLoading, isError } = useGetAttendanceSheet(
    offeringId,
    selectedDate
  );

  const { mutate: save, isPending: isSaving } = useSaveAttendance();

  // --- Effects ---
  useEffect(() => {
    if (sheet) {
      const statusMap: Record<number, string> = {};
      const remarksMap: Record<number, string> = {};

      sheet.students.forEach((s) => {
        statusMap[s.studentId] = s.status || "";
        remarksMap[s.studentId] = s.remarks || "";
      });

      setAttendanceData(statusMap);
      setRemarksData(remarksMap);
    }
  }, [sheet]);

  // --- Handlers ---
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

  const markAllPresent = () => {
    if (!sheet) return;
    const newStatusMap = { ...attendanceData };
    sheet.students.forEach(s => {
       // Only mark if currently unmarked or empty to prevent accidental overwrites of absent
       if (!newStatusMap[s.studentId]) {
         newStatusMap[s.studentId] = "PRESENT";
       }
    });
    setAttendanceData(newStatusMap);
  };

  // --- Derived State ---
  const filteredStudents = useMemo(() => {
    if (!sheet) return [];
    return sheet.students.filter(student => 
      student.studentName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      student.studentIdString.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [sheet, searchQuery]);

  // Stats Calculation
  const stats = Object.values(attendanceData).reduce((acc, status) => {
    if (!status) {
      acc["UNMARKED"] = (acc["UNMARKED"] || 0) + 1;
    } else {
      acc[status] = (acc[status] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const totalStudents = sheet?.students.length || 0;
  const unmarkedCount = totalStudents - ((stats["PRESENT"] || 0) + (stats["ABSENT"] || 0));
  const attendanceRate = totalStudents > 0 ? ((stats["PRESENT"] || 0) / totalStudents) * 100 : 0;

  // --- Loading / Error ---
  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center gap-3">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground animate-pulse">Loading class list...</p>
      </div>
    );
  }

  if (isError || !sheet) {
    return (
      <div className="flex h-[60vh] w-full flex-col items-center justify-center gap-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500 dark:bg-red-900/20">
          <MoreHorizontal className="h-8 w-8" />
        </div>
        <div className="max-w-md space-y-1">
          <h3 className="text-xl font-semibold tracking-tight">System Error</h3>
          <p className="text-muted-foreground">Could not load the attendance sheet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col space-y-8 p-6 md:p-8 animate-in fade-in duration-500 bg-background/50 relative">
      
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b pb-6">
        <div className="flex items-start gap-4">
          <Button variant="outline" size="icon" className="h-10 w-10 shrink-0 rounded-full" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <CheckSquare className="h-8 w-8 text-primary" />
              Class Attendance
            </h1>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-end sm:items-center gap-4 w-full md:w-auto">
           {/* Date Picker Card */}
           <div className="flex items-center gap-3 bg-card px-4 py-2 rounded-lg border shadow-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Session Date</span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-transparent border-none p-0 text-sm font-semibold focus:ring-0 text-foreground w-[130px]"
                />
              </div>
           </div>
           
           {/* Save Status Badge */}
           {sheet.sessionId ? (
              <Badge variant="outline" className="h-10 px-4 bg-blue-50 text-blue-700 border-blue-200 gap-2">
                 <CheckCircle2 className="h-4 w-4" /> Saved
              </Badge>
           ) : (
              <Badge variant="outline" className="h-10 px-4 bg-amber-50 text-amber-700 border-amber-200 gap-2">
                 <AlertCircle className="h-4 w-4" /> Unsaved
              </Badge>
           )}
        </div>
      </div>

      {/* --- STATS CARDS --- */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
         {/* Total Students */}
         <Card className="bg-gradient-to-br from-slate-50 to-white dark:from-slate-900/50 dark:to-slate-900 border-slate-200 shadow-sm">
            <CardHeader className="p-4 pb-2">
               <CardTitle className="text-sm font-medium text-muted-foreground">Total Students</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
               <div className="text-2xl font-bold flex items-center gap-2">
                  {totalStudents}
                  <Users className="h-4 w-4 text-slate-400" />
               </div>
            </CardContent>
         </Card>

         {/* Present */}
         <Card className="bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-900/20 dark:to-emerald-950/10 border-emerald-100 dark:border-emerald-900 shadow-sm">
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
               <CardTitle className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Present</CardTitle>
               <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </CardHeader>
            <CardContent className="p-4 pt-0">
               <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{stats["PRESENT"] || 0}</div>
               <Progress value={attendanceRate} className="h-1.5 mt-2 bg-emerald-100 [&>div]:bg-emerald-500" />
            </CardContent>
         </Card>

         {/* Absent */}
         <Card className="bg-gradient-to-br from-red-50 to-white dark:from-red-900/20 dark:to-red-950/10 border-red-100 dark:border-red-900 shadow-sm">
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
               <CardTitle className="text-sm font-medium text-red-600 dark:text-red-400">Absent</CardTitle>
               <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
            </CardHeader>
            <CardContent className="p-4 pt-0">
               <div className="text-2xl font-bold text-red-700 dark:text-red-400">{stats["ABSENT"] || 0}</div>
               <div className="text-xs text-red-600/60 mt-2 font-medium">
                  {totalStudents > 0 ? (((stats["ABSENT"] || 0) / totalStudents) * 100).toFixed(0) : 0}% Rate
               </div>
            </CardContent>
         </Card>

         {/* Unmarked */}
         <Card className={`bg-gradient-to-br from-amber-50 to-white dark:from-amber-900/20 dark:to-amber-950/10 border-amber-100 dark:border-amber-900 shadow-sm transition-all ${unmarkedCount > 0 ? 'ring-2 ring-amber-500/20' : 'opacity-60'}`}>
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
               <CardTitle className="text-sm font-medium text-amber-600 dark:text-amber-400">Unmarked</CardTitle>
               <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            </CardHeader>
            <CardContent className="p-4 pt-0">
               <div className="text-2xl font-bold text-amber-700 dark:text-amber-400">{unmarkedCount}</div>
               <p className="text-xs text-amber-600/60 mt-2 font-medium">Pending action</p>
            </CardContent>
         </Card>
      </div>

      {/* --- ACTION BAR & SEARCH --- */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 py-2">
         <div className="relative w-full sm:w-72">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search student..."
              className="pl-9 bg-background"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
         </div>
         <Button variant="secondary" onClick={markAllPresent} className="w-full sm:w-auto">
            Mark Remaining Present
         </Button>
      </div>

      {/* --- STUDENT LIST --- */}
      <Card className="border-border shadow-sm overflow-hidden">
        <div className="bg-muted/40 border-b px-6 py-3 flex justify-between items-center">
            <h3 className="font-semibold text-sm text-foreground">Student Roster</h3>
            <span className="text-xs text-muted-foreground">{filteredStudents.length} Students found</span>
        </div>
        <div className="divide-y divide-border">
          {filteredStudents.map((student) => (
            <div
              key={student.studentId}
              className="flex flex-col md:flex-row md:items-center justify-between p-4 hover:bg-muted/30 transition-colors gap-4 group"
            >
              {/* Student Info */}
              <div className="flex items-center gap-4 min-w-[240px]">
                 <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                    {student.studentName.charAt(0)}
                 </div>
                 <div>
                    <div className="font-medium text-foreground group-hover:text-primary transition-colors">
                      {student.studentName}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">
                      {student.studentIdString}
                    </div>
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
                  className="flex items-center gap-2 sm:gap-4"
                >
                  <StatusOption
                    studentId={student.studentId}
                    value="PRESENT"
                    label="Present"
                    activeClass="peer-data-[state=checked]:bg-emerald-600 peer-data-[state=checked]:text-white peer-data-[state=checked]:border-emerald-600 dark:peer-data-[state=checked]:bg-emerald-500"
                  />
                  <StatusOption
                    studentId={student.studentId}
                    value="ABSENT"
                    label="Absent"
                    activeClass="peer-data-[state=checked]:bg-red-600 peer-data-[state=checked]:text-white peer-data-[state=checked]:border-red-600 dark:peer-data-[state=checked]:bg-red-500"
                  />
                </RadioGroup>
              </div>
            </div>
          ))}
          
          {filteredStudents.length === 0 && (
             <div className="p-12 text-center text-muted-foreground">
                No students found matching "{searchQuery}"
             </div>
          )}
        </div>
      </Card>

      {/* --- STICKY SAVE BAR --- */}
      <div className="fixed bottom-6 left-0 right-0 px-6 md:px-8 pointer-events-none">
         <div className="max-w-7xl mx-auto flex justify-end">
            <div className="bg-background/80 backdrop-blur-lg border shadow-xl p-2 rounded-xl pointer-events-auto flex items-center gap-4">
               <div className="px-4 text-sm font-medium text-muted-foreground hidden sm:block">
                  {unmarkedCount > 0 ? `${unmarkedCount} students remaining` : 'All students marked'}
               </div>
               <Separator orientation="vertical" className="h-6 hidden sm:block" />
               <Button
                  size="lg"
                  onClick={handleSave}
                  disabled={isSaving || isLoading}
                  className="shadow-lg min-w-[140px]"
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Save Changes
                </Button>
            </div>
         </div>
      </div>
      
      {/* Spacer for sticky bar */}
      <div className="h-16" />
    </div>
  );
}

// Updated StatusOption
function StatusOption({ studentId, value, label, activeClass }: any) {
  const uniqueId = `status-${studentId}-${value}`;
  const isPresent = value === "PRESENT";
  const Icon = isPresent ? CheckCircle2 : XCircle;

  return (
    <div className="relative">
      <RadioGroupItem value={value} id={uniqueId} className="peer sr-only" />
      <Label
        htmlFor={uniqueId}
        className={`
            flex items-center gap-2 px-4 py-2 rounded-full border border-border cursor-pointer
            text-sm font-medium transition-all duration-200 select-none
            bg-background hover:bg-muted/50
            
            ${activeClass}
            peer-data-[state=checked]:shadow-sm
            peer-data-[state=checked]:ring-2 peer-data-[state=checked]:ring-offset-2 peer-data-[state=checked]:ring-offset-background peer-data-[state=checked]:ring-transparent
        `}
      >
        <Icon className={`w-4 h-4 ${isPresent ? 'text-emerald-500' : 'text-red-500'} peer-data-[state=checked]:text-white`} />
        <span className="hidden sm:inline">{label}</span>
      </Label>
    </div>
  );
}