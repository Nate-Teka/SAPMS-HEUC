"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  CalendarCheck,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Briefcase,
  ArrowRight,
  School,
  CalendarDays,
  Loader2,
} from "lucide-react";

import { useCurrentUser } from "@/lib/api/auth/auth.hooks";
import { useGetTodaysClasses } from "@/lib/api/po-officer/officer.hooks";
import { useGetCurrentSemester } from "@/lib/api/academic-semester/academic-semester.hooks";
import { useGetOfferingsBySemester } from "@/lib/api/courseOffering/course-offering.hooks";
import { useGetAllRooms } from "@/lib/api/room/room.hooks";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

// Colors for Charts
const COLORS = ["#10b981", "#f59e0b", "#ef4444", "#3b82f6"];

export default function ProgramOfficerDashboard() {
  const { data: user } = useCurrentUser();
  const { data: todayClasses, isLoading: loadingClasses } = useGetTodaysClasses();
  const { data: rooms, isLoading: loadingRooms } = useGetAllRooms();
  const { currentSemesterId, data: semesters } = useGetCurrentSemester();
  const { data: offerings, isLoading: loadingOfferings } = useGetOfferingsBySemester(currentSemesterId || 0);

  // --- Metrics Calculations ---

  // 1. Attendance Metrics (Today)
  const attendanceStats = useMemo(() => {
    if (!todayClasses) return { present: 0, absent: 0, pending: 0, total: 0 };
    const total = todayClasses.length;
    const present = todayClasses.filter((c) => c.status === "PRESENT").length;
    const absent = todayClasses.filter((c) => c.status === "ABSENT").length;
    const pending = todayClasses.filter((c) => c.status === "PENDING").length;
    return { present, absent, pending, total };
  }, [todayClasses]);

  // 2. Scheduling Progress (Semester Wide)
  const schedulingStats = useMemo(() => {
    if (!offerings) return { scheduled: 0, pending: 0, percentage: 0 };
    const total = offerings.length;
    // Assuming "ACTIVE" means fully scheduled/approved and "PLANNED" means waiting
    const scheduled = offerings.filter((o) => o.status === "ACTIVE").length;
    const pending = total - scheduled;
    const percentage = total > 0 ? Math.round((scheduled / total) * 100) : 0;
    return { scheduled, pending, percentage };
  }, [offerings]);

  // 3. Room Utilization
  const roomStats = useMemo(() => {
    if (!rooms) return { total: 0, labs: 0, lectures: 0 };
    return {
      total: rooms.length,
      labs: rooms.filter((r) => r.type === "LABORATORY").length,
      lectures: rooms.filter((r) => r.type === "LECTURE_HALL").length,
    };
  }, [rooms]);

  // 4. Live/Upcoming Classes (Simple time logic)
  const upcomingClasses = useMemo(() => {
    if (!todayClasses) return [];
    const now = new Date();
    const currentTimeStr = now.toTimeString().slice(0, 5); // "HH:MM"

    return todayClasses
      .filter((c) => c.endTime > currentTimeStr) // Not yet finished
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
      .slice(0, 3); // Take top 3
  }, [todayClasses]);

  // Chart Data
  const attendanceChartData = [
    { name: "Present", value: attendanceStats.present },
    { name: "Pending", value: attendanceStats.pending },
    { name: "Absent", value: attendanceStats.absent },
  ];

  if (loadingClasses || loadingRooms || loadingOfferings) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-64px)] w-full">
      <div className="flex flex-col p-6 space-y-8 animate-in fade-in duration-500 bg-slate-50/50 min-h-screen">
        
        {/* --- Header Section --- */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
              <LayoutDashboard className="h-8 w-8 text-primary" />
              Program Officer Portal
            </h1>
            <p className="text-muted-foreground mt-1 text-lg">
              Overview of scheduling, rooms, and instructor attendance for{" "}
              <span className="font-semibold text-foreground">
                {new Date().toLocaleDateString("en-US", { weekday: 'long', month: 'long', day: 'numeric' })}
              </span>.
            </p>
          </div>
          <div className="flex gap-2">
             <Link href="/program-officer/scheduler">
              <Button className="shadow-sm bg-primary text-primary-foreground hover:bg-primary/90">
                <CalendarCheck className="mr-2 h-4 w-4" />
                Scheduler
              </Button>
            </Link>
             <Link href="/program-officer/attendance">
              <Button variant="outline" className="shadow-sm">
                <Briefcase className="mr-2 h-4 w-4" />
                Take Attendance
              </Button>
            </Link>
          </div>
        </div>

        <Separator />

        {/* --- KPI Cards Row --- */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Classes Today"
            value={attendanceStats.total}
            icon={School}
            color="text-blue-600"
            bg="bg-blue-50"
            description="Total scheduled sessions"
          />
          <StatCard
            title="Rooms Managed"
            value={roomStats.total}
            icon={MapPin}
            color="text-purple-600"
            bg="bg-purple-50"
            description={`${roomStats.labs} Labs, ${roomStats.lectures} Halls`}
          />
          <StatCard
            title="Scheduling Done"
            value={`${schedulingStats.percentage}%`}
            icon={CalendarCheck}
            color="text-emerald-600"
            bg="bg-emerald-50"
            description={`${schedulingStats.pending} sections pending`}
          />
          <StatCard
            title="Pending Attendance"
            value={attendanceStats.pending}
            icon={Clock}
            color="text-amber-600"
            bg="bg-amber-50"
            description="Instructors not marked yet"
            isAlert={attendanceStats.pending > 0}
          />
        </div>

        <div className="grid gap-6 md:grid-cols-7">
          
          {/* --- Live Class Feed (Left Column) --- */}
          <Card className="md:col-span-4 border shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Live & Upcoming Classes
              </CardTitle>
              <CardDescription>
                Real-time view of classes happening now or starting soon.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingClasses.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-muted-foreground bg-muted/20 rounded-lg">
                    <CalendarCheck className="h-10 w-10 mb-2 opacity-20" />
                    <p>No classes scheduled for the rest of the day.</p>
                  </div>
                ) : (
                  upcomingClasses.map((cls, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex flex-col items-center justify-center h-12 w-12 rounded-lg bg-blue-100 text-blue-700">
                          <span className="text-xs font-bold uppercase">{cls.startTime.slice(0,5)}</span>
                        </div>
                        <div className="space-y-1">
                          <p className="font-semibold text-sm leading-none">{cls.courseTitle}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-2">
                            <span className="font-mono bg-muted px-1.5 py-0.5 rounded">{cls.courseCode}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1"><MapPin className="h-3 w-3"/> {cls.roomNumber || "TBA"}</span>
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                         <Badge 
                            variant="outline" 
                            className={cls.status === 'PENDING' ? 'bg-amber-50 text-amber-700 border-amber-200' : 
                                      cls.status === 'PRESENT' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                                      'bg-red-50 text-red-700 border-red-200'}
                         >
                            {cls.status}
                         </Badge>
                         <p className="text-[10px] text-muted-foreground mt-1">{cls.instructorName}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
            <CardFooter className="bg-muted/10 border-t py-3">
              <Link href="/program-officer/attendance" className="w-full">
                <Button variant="ghost" className="w-full justify-between text-muted-foreground hover:text-primary">
                  View Full Daily Schedule <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardFooter>
          </Card>

          {/* --- Right Column (Charts & Progress) --- */}
          <div className="md:col-span-3 space-y-6">
            
            {/* 1. Scheduling Progress */}
            <Card className="border shadow-sm">
                <CardHeader className="pb-2">
                    <CardTitle className="text-base">Scheduling Progress</CardTitle>
                    <CardDescription>Target: 100% scheduled</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="font-medium text-emerald-600">{schedulingStats.scheduled} Scheduled</span>
                            <span className="text-muted-foreground">{schedulingStats.pending} Pending</span>
                        </div>
                        <Progress value={schedulingStats.percentage} className="h-2.5" />
                    </div>
                </CardContent>
            </Card>

            {/* 2. Attendance Overview Chart */}
            <Card className="border shadow-sm h-[320px]">
                <CardHeader className="pb-0">
                    <CardTitle className="text-base">Instructor Attendance</CardTitle>
                    <CardDescription>Today's status distribution</CardDescription>
                </CardHeader>
                <CardContent className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={attendanceChartData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {attendanceChartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip 
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                            <Legend verticalAlign="bottom" height={36}/>
                        </PieChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

          </div>
        </div>
      </div>
    </ScrollArea>
  );
}

function StatCard({ title, value, icon: Icon, color, bg, description, isAlert }: any) {
  return (
    <Card className={`border shadow-sm transition-all hover:shadow-md ${isAlert ? 'ring-2 ring-amber-500/20' : ''}`}>
      <CardContent className="p-6 flex items-start gap-4">
        <div className={`p-3 rounded-xl ${bg} ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h2 className="text-2xl font-bold tracking-tight">{value}</h2>
          {description && (
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}