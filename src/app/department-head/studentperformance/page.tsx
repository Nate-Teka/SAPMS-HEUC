"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  BookOpen,
  User,
  ArrowRight,
  Loader2,
  AlertCircle,
  Library,
  GraduationCap,
  CalendarDays,
  Clock,
  ListFilter,
  LayoutGrid,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useGetDepartmentCourses } from "@/lib/api/department/department.hooks";

export default function DepartmentCoursesPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const { data: courses, isLoading, isError } = useGetDepartmentCourses(search);

  const filteredCourses = useMemo(() => {
    if (!courses) return [];
    return courses.filter((c) => {
      const matchesSearch =
        c.courseName.toLowerCase().includes(search.toLowerCase()) ||
        c.instructorName.toLowerCase().includes(search.toLowerCase());
      return matchesSearch;
    });
  }, [courses, search]);

  return (
    <ScrollArea className="h-[calc(100vh-64px)] w-full">
    <div className="flex min-h-screen w-full flex-col space-y-8 p-6 md:p-8 animate-in fade-in duration-500 bg-background/50">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <User className="h-8 w-8 text-primary" />
            Student Performance
          </h1>
          <p className="mt-2 text-muted-foreground text-lg">
            Track Student Progress Here.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="px-3 py-1 text-sm bg-background shadow-sm"
          >
            <CalendarDays className="w-3.5 h-3.5 mr-2 text-muted-foreground" />
            Active Semester
          </Badge>
        </div>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by course or instructor..."
            className="pl-9 bg-background"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[180px] bg-background">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Courses</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : isError ? (
        <div className="flex h-64 flex-col items-center justify-center text-red-500 gap-2">
          <AlertCircle className="h-8 w-8" />
          <p>Failed to load courses. Please try again.</p>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg bg-muted/20">
          <BookOpen className="h-8 w-8 mb-2 opacity-50" />
          <p>No courses found matching your search.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <Card
              key={course.offeringId}
              className="group flex flex-col justify-between overflow-hidden border-border bg-card transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-primary/50"
            >
              <CardHeader className="pb-3 border-b border-border/50 bg-linear-to-r from-muted/50 to-transparent">
                <div className="flex justify-between items-start mb-2">
                  <Badge
                    variant="outline"
                    className="bg-background font-mono text-xs"
                  >
                    {course.courseCode}
                  </Badge>
                  <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 hover:bg-blue-200">
                    {course.sectionName}
                  </Badge>
                </div>
                <CardTitle className="font-bold text-lg leading-tight line-clamp-2">
                  {course.courseName}
                </CardTitle>
                <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
                  <CalendarDays className="h-3 w-3" />
                  {course.semesterName}
                </div>
              </CardHeader>

              <CardContent className="pt-4 space-y-4">
                <div className="text-sm space-y-3">
                  <div className="flex items-center gap-3 p-2 rounded-md bg-muted/40">
                    <div className="bg-primary/10 p-1.5 rounded-full">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Instructor
                      </p>
                      <p className="font-medium text-sm">
                        {course.instructorName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-2 rounded-md bg-muted/40">
                    <div className="bg-emerald-100 dark:bg-emerald-900/30 p-1.5 rounded-full">
                      <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Class Size
                      </p>
                      <p className="font-medium text-sm">
                        {course.studentCount} Students
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="pt-4 pb-4 px-4 bg-muted/20 border-t">
                 <Link href={`/department-head/courses/${course.offeringId}/gradebook`} className="w-full">
                  <Button
                    className="w-full gap-2 group-hover:bg-primary group-hover:text-primary-foreground transition-all"
                    variant="outline"
                  >
                    View Gradebook
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
    </ScrollArea>
  );
}
