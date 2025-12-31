"use client";

import React, { useState, useMemo } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { 
  Download, 
  Search, 
  Filter, 
  AlertTriangle, 
  CheckCircle2, 
  Users, 
  UserX,
  Briefcase
} from "lucide-react";

import { useGetInstructorAttendanceReport, useGetStudentAttendanceReport } from "@/lib/api/department/department.hooks";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

export default function DepartmentAttendancePage() {
  const [activeTab, setActiveTab] = useState("students");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const { data: instructors, isLoading: loadingInstructors } = useGetInstructorAttendanceReport();
  const { data: students, isLoading: loadingStudents } = useGetStudentAttendanceReport();

  const studentMetrics = useMemo(() => {
    if (!students) return { ngCount: 0, warningCount: 0, activeCount: 0 };
    return {
      ngCount: students.filter(s => s.status === "NG").length,
      warningCount: students.filter(s => s.status === "WARNING").length,
      activeCount: students.filter(s => s.status === "ACTIVE").length,
    };
  }, [students]);

  const instructorMetrics = useMemo(() => {
    if (!instructors) return { avgRate: 0, lowPerformers: 0 };
    const totalRate = instructors.reduce((acc, curr) => acc + curr.attendanceRate, 0);
    return {
      avgRate: instructors.length ? (totalRate / instructors.length).toFixed(1) : 0,
      lowPerformers: instructors.filter(i => i.attendanceRate < 85).length
    };
  }, [instructors]);

  const studentPieData = [
    { name: "Active", value: studentMetrics.activeCount, color: "#10b981" }, // Emerald
    { name: "Warning", value: studentMetrics.warningCount, color: "#f59e0b" }, // Amber
    { name: "NG (No Grade)", value: studentMetrics.ngCount, color: "#ef4444" }, // Red
  ];

  const filteredStudents = useMemo(() => {
    if (!students) return [];
    return students.filter(s => {
      const matchesSearch = s.studentName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            s.studentId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = statusFilter === "ALL" || s.status === statusFilter;
      return matchesSearch && matchesFilter;
    });
  }, [students, searchTerm, statusFilter]);

  return (
    <div className="flex flex-col p-6 space-y-8 animate-in fade-in duration-500 min-h-screen bg-background/50">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Attendance Reports</h1>
          <p className="text-muted-foreground mt-1">
            Monitor department-wide attendance and automatic NG grade assignments.
          </p>
        </div>
        <Button variant="outline" className="gap-2 shadow-sm">
          <Download className="h-4 w-4" /> Export Report
        </Button>
      </div>

      <Tabs defaultValue="students" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full max-w-[400px] grid-cols-2">
          <TabsTrigger value="students">Student Attendance</TabsTrigger>
          <TabsTrigger value="instructors">Faculty Attendance</TabsTrigger>
        </TabsList>

        <TabsContent value="students" className="space-y-6 mt-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard 
              title="At Risk (NG)" 
              value={studentMetrics.ngCount} 
              icon={AlertTriangle} 
              color="text-red-600" 
              bg="bg-red-50"
              description="Students with >25% absence"
            />
            <StatCard 
              title="Warning Zone" 
              value={studentMetrics.warningCount} 
              icon={AlertTriangle} 
              color="text-amber-600" 
              bg="bg-amber-50"
              description="Approaching NG threshold"
            />
            <StatCard 
              title="Good Standing" 
              value={studentMetrics.activeCount} 
              icon={CheckCircle2} 
              color="text-emerald-600" 
              bg="bg-emerald-50"
              description="Regular attendance"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-4">
            <Card className="md:col-span-1 border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Status Distribution</CardTitle>
              </CardHeader>
              <CardContent className="h-[250px]">
                 <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={studentPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {studentPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                 </ResponsiveContainer>
                 <div className="flex justify-center gap-4 text-xs text-muted-foreground mt-2">
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500" /> Active</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-500" /> Warning</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500" /> NG</div>
                 </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-3 border shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">Student Roster</CardTitle>
                </div>
                <div className="flex gap-4 pt-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search student name or ID..." 
                      className="pl-9" 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[180px]">
                      <div className="flex items-center gap-2">
                        <Filter className="h-4 w-4 text-muted-foreground"/>
                        <SelectValue placeholder="Filter Status" />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Statuses</SelectItem>
                      <SelectItem value="NG">NG Only</SelectItem>
                      <SelectItem value="WARNING">Warning Only</SelectItem>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                {loadingStudents ? (
                   <div className="space-y-2">
                     <Skeleton className="h-10 w-full" />
                     <Skeleton className="h-10 w-full" />
                     <Skeleton className="h-10 w-full" />
                   </div>
                ) : filteredStudents.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground">No students found matching filters.</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Course</TableHead>
                        <TableHead>Sessions</TableHead>
                        <TableHead>Absence %</TableHead>
                        <TableHead className="text-right">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredStudents.map((student) => (
                        <TableRow key={`${student.studentId}-${student.courseCode}`}>
                          <TableCell>
                            <div className="font-medium">{student.studentName}</div>
                            <div className="text-xs text-muted-foreground">{student.studentId}</div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">{student.courseCode}</div>
                            <div className="text-xs text-muted-foreground">{student.sectionName}</div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                               {student.totalSessions - student.absentSessions} / {student.totalSessions}
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className={student.absencePercentage >= 25 ? "text-red-600 font-bold" : ""}>
                               {student.absencePercentage}%
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                             <StatusBadge status={student.status} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="instructors" className="space-y-6 mt-6">
           <div className="grid gap-4 md:grid-cols-2">
              <StatCard 
                 title="Avg. Faculty Attendance" 
                 value={`${instructorMetrics.avgRate}%`} 
                 icon={Briefcase} 
                 color="text-blue-600" 
                 bg="bg-blue-50"
              />
              <StatCard 
                 title="Low Attendance Staff" 
                 value={instructorMetrics.lowPerformers} 
                 icon={UserX} 
                 color="text-red-600" 
                 bg="bg-red-50"
                 description="Below 85% attendance rate"
              />
           </div>

           <Card className="border shadow-sm">
             <CardHeader>
               <CardTitle>Faculty Attendance Records</CardTitle>
               <CardDescription>Based on records submitted by Program Officers.</CardDescription>
             </CardHeader>
             <CardContent>
               {loadingInstructors ? (
                 <div className="space-y-2">
                   <Skeleton className="h-10 w-full" />
                   <Skeleton className="h-10 w-full" />
                 </div>
               ) : (
                 <Table>
                   <TableHeader>
                     <TableRow>
                       <TableHead>Instructor</TableHead>
                       <TableHead>Scheduled Classes</TableHead>
                       <TableHead>Classes Taught</TableHead>
                       <TableHead>Missed</TableHead>
                       <TableHead className="text-right">Attendance Rate</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                     {instructors?.map((inst) => (
                       <TableRow key={inst.instructorId}>
                         <TableCell className="font-medium">{inst.instructorName}</TableCell>
                         <TableCell>{inst.totalSessionsScheduled}</TableCell>
                         <TableCell className="text-emerald-600">{inst.presentCount}</TableCell>
                         <TableCell className={inst.absentCount > 0 ? "text-red-500 font-medium" : "text-muted-foreground"}>
                            {inst.absentCount}
                         </TableCell>
                         <TableCell className="text-right">
                           <Badge variant={inst.attendanceRate < 85 ? "destructive" : "outline"} className={inst.attendanceRate >= 95 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : ""}>
                             {inst.attendanceRate}%
                           </Badge>
                         </TableCell>
                       </TableRow>
                     ))}
                   </TableBody>
                 </Table>
               )}
             </CardContent>
           </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, bg, description }: any) {
  return (
    <Card className="border shadow-sm">
      <CardContent className="p-6 flex items-center gap-4">
        <div className={`p-3 rounded-full ${bg} ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h2 className="text-2xl font-bold">{value}</h2>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "NG") {
    return (
      <Badge variant="destructive" className="gap-1 pl-1 pr-2">
        <AlertTriangle className="h-3 w-3" /> NG (Dropped)
      </Badge>
    );
  }
  if (status === "WARNING") {
    return (
      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
        Warning
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
      Active
    </Badge>
  );
}