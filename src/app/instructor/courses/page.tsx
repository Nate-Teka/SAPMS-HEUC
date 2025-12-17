"use client";

import React, { useState, useMemo } from "react";
import { useGetInstructorCourses } from "@/lib/api/instructor/instructor.hooks";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  BookOpen,
  CalendarDays,
  Users,
  ArrowRight,
  Loader2,
  GraduationCap,
  ClipboardCheck,
  MoreHorizontal,
  Search,
  Filter,
  Library,
  Clock,
  LayoutGrid,
  ListFilter
} from "lucide-react";
import Link from "next/link";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

export default function MyCourses() {
  const { data: courses, isLoading, isError } = useGetInstructorCourses();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // --- Derived State & Calculations ---
  
  const filteredCourses = useMemo(() => {
    if (!courses) return [];
    return courses.filter((course) => {
      const matchesSearch =
        course.courseTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.courseCode.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === "ALL" || course.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [courses, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    if (!courses) return { total: 0, active: 0, hours: 0 };
    return {
      total: courses.length,
      active: courses.filter((c) => c.status === "ACTIVE").length,
      hours: courses.reduce((acc, curr) => acc + (curr.contactHours || 0), 0),
    };
  }, [courses]);

  // --- Styles Helper ---

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return {
          badge: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400",
          border: "border-l-4 border-l-emerald-500",
        };
      case "PLANNED":
        return {
          badge: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400",
          border: "border-l-4 border-l-amber-500",
        };
      case "CLOSED":
        return {
          badge: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400",
          border: "border-l-4 border-l-slate-400",
        };
      default:
        return {
          badge: "bg-slate-50 text-slate-600 border-slate-200",
          border: "border-l-4 border-l-slate-300",
        };
    }
  };

  // --- Loading / Error States ---

  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center gap-3">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground animate-pulse">Loading courses...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-[60vh] w-full flex-col items-center justify-center gap-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500 dark:bg-red-900/20">
          <MoreHorizontal className="h-8 w-8" />
        </div>
        <div className="max-w-md space-y-1">
          <h3 className="text-xl font-semibold tracking-tight">System Error</h3>
          <p className="text-muted-foreground">
            We couldn't load your courses. This might be a temporary network issue.
          </p>
          <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col space-y-8 p-6 md:p-8 animate-in fade-in duration-500 bg-background/50">
      
      {/* --- HEADER SECTION --- */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Library className="h-8 w-8 text-primary" />
            My Courses
          </h1>
          <p className="mt-2 text-muted-foreground text-lg">
            Manage your assigned sections, grading, and attendance.
          </p>
        </div>
        <div className="flex items-center gap-2">
           <Badge variant="outline" className="px-3 py-1 text-sm bg-background shadow-sm">
              <CalendarDays className="w-3.5 h-3.5 mr-2 text-muted-foreground" />
              AY 2024-2025
           </Badge>
        </div>
      </div>

      {/* --- MINI STATS --- */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/20 dark:to-background border-blue-100 dark:border-blue-900 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-600 dark:text-blue-400">Total Assigned</CardTitle>
            <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">Courses in your list</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-950/20 dark:to-background border-emerald-100 dark:border-emerald-900 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Active Sections</CardTitle>
            <Users className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.active}</div>
            <p className="text-xs text-muted-foreground">Currently in session</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-white dark:from-purple-950/20 dark:to-background border-purple-100 dark:border-purple-900 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-600 dark:text-purple-400">Teaching Hours</CardTitle>
            <Clock className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.hours}</div>
            <p className="text-xs text-muted-foreground">Weekly contact hours</p>
          </CardContent>
        </Card>
      </div>

      {/* --- FILTERS --- */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between pt-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search course title or code..."
            className="pl-9 bg-background"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <ListFilter className="h-4 w-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px] bg-background">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="ACTIVE">Active Only</SelectItem>
              <SelectItem value="PLANNED">Planned</SelectItem>
              <SelectItem value="CLOSED">Closed/Archived</SelectItem>
            </SelectContent>
          </Select>
          <div className="h-8 w-[1px] bg-border mx-2 hidden md:block" />
          <Button variant="ghost" size="icon" className="hidden md:flex">
             <LayoutGrid className="h-4 w-4 text-muted-foreground" />
          </Button>
        </div>
      </div>

      {/* --- CONTENT GRID --- */}
      {filteredCourses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 rounded-xl border border-dashed bg-muted/30">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
             {searchQuery ? <Search className="h-6 w-6 opacity-50" /> : <BookOpen className="h-6 w-6 opacity-50" />}
          </div>
          <h3 className="mt-4 text-lg font-medium text-foreground">
            {searchQuery ? "No matching courses found" : "No courses assigned"}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground max-w-sm text-center">
            {searchQuery 
              ? `We couldn't find any courses matching "${searchQuery}".` 
              : "You haven't been assigned any courses for this semester."}
          </p>
          {searchQuery && (
            <Button variant="secondary" onClick={() => {setSearchQuery(""); setStatusFilter("ALL")}} className="mt-2">
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          {filteredCourses.map((course) => {
             const styles = getStatusConfig(course.status);
             
             return (
              <Card
                key={course.id}
                className={`group flex flex-col justify-between overflow-hidden border-border bg-card transition-all duration-300 hover:shadow-xl dark:hover:border-primary/50 hover:-translate-y-1 ${styles.border}`}
              >
                <div>
                  <CardHeader className="pb-3 border-b border-border/50 bg-gradient-to-r from-muted/50 to-transparent">
                    <div className="flex justify-between items-start mb-2">
                      <Badge
                        variant="outline"
                        className="bg-background text-foreground/80 border-border shadow-sm font-mono text-xs tracking-tight"
                      >
                        {course.courseCode}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`${styles.badge} border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider`}
                      >
                        {course.status}
                      </Badge>
                    </div>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <h3 className="font-bold text-lg leading-tight text-foreground line-clamp-1 cursor-help">
                            {course.courseTitle}
                          </h3>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{course.courseTitle}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <GraduationCap className="h-3 w-3" />
                      {course.sectionYearLevel ? `Year ${course.sectionYearLevel}` : "Year TBD"} • {course.sectionName}
                    </p>
                  </CardHeader>

                  <CardContent className="pt-4 pb-2">
                    <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm">
                      
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Semester</span>
                        <div className="flex items-center gap-2">
                           <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
                           <span className="font-medium truncate">{course.semesterName}</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Credits</span>
                        <div className="flex items-center gap-2">
                           <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                           <span className="font-medium">{course.contactHours} Hours</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="flex flex-col gap-2 pt-4 pb-4 px-4 border-t border-border bg-muted/20">
                  <div className="grid grid-cols-2 gap-2 w-full">
                      <Link href={`/instructor/courses/${course.id}/attendance`} className="w-full">
                        <Button variant="outline" size="sm" className="w-full gap-2 bg-background hover:bg-muted text-foreground border-border h-8">
                            <ClipboardCheck className="h-3.5 w-3.5 text-muted-foreground" />
                            Attendance
                        </Button>
                      </Link>

                      <Link href={`/instructor/courses/${course.id}/gradebook`} className="w-full">
                        <Button variant="outline" size="sm" className="w-full gap-2 bg-background hover:bg-muted text-foreground border-border h-8">
                            <GraduationCap className="h-3.5 w-3.5 text-muted-foreground" />
                            Grades
                        </Button>
                      </Link>
                  </div>

                  <Link href={`/instructor/courses/${course.id}`} className="w-full">
                    <Button size="sm" className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all active:scale-[0.98]">
                      Manage Class <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}