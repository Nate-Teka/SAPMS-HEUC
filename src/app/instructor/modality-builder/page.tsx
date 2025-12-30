"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api/client";
import API_CONFIG from "@/lib/api/config";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import AssessmentManager from "@/components/domain/assessment/AssessmentManager";
import { Loader2, BookOpen } from "lucide-react";
import { InstructorCourse } from "@/lib/api/instructor/instructor.types";

export default function InstructorAssessmentsPage() {
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");

  const { data: courses, isLoading } = useQuery({
    queryKey: ["instructor-courses"],
    queryFn: async () => {
      const { data } = await apiClient.get<InstructorCourse[]>(
        `${API_CONFIG.ENDPOINTS.INSTRUCTOR}/courses`
      );
      return data;
    },
  });

  const uniqueCourses = React.useMemo(() => {
    if (!courses) return [];
    const seen = new Set<number>();
    return courses.filter((c) => {
      if (!c.courseId) return false;

      if (seen.has(c.courseId)) {
        return false;
      }
      seen.add(c.courseId);
      return true;
    });
  }, [courses]);

  const selectedCourse = uniqueCourses.find(
    (c) => c.courseId.toString() === selectedCourseId
  );

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col p-6 space-y-6 w-full animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight">
          Manage Assessments
        </h1>
        <p className="text-muted-foreground">
          Configure quizzes, assignments, and exams for your active courses.
        </p>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <BookOpen className="w-4 h-4" /> Select Course
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Select
            value={selectedCourseId}
            onValueChange={(value) => {
              setSelectedCourseId(value);
              console.log("Selected course ID:", value); // ✅ Log the ID
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Choose a course to manage..." />
            </SelectTrigger>
            <SelectContent>
              {uniqueCourses.map((course) => (
                <SelectItem
                  key={course.courseId}
                  value={course.courseId.toString()}
                >
                  <span className="font-medium">{course.courseCode}</span>
                  <span className="text-muted-foreground">
                    {" "}
                    - {course.courseTitle}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedCourseId && selectedCourse ? (
        <div className="border-t pt-6">
          <AssessmentManager
            courseOfferingId={selectedCourse.id}
            courseCode={selectedCourse.courseCode}
            isInstructor={true}
          />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed rounded-xl bg-muted/20 text-muted-foreground">
          <BookOpen className="w-10 h-10 mb-4 opacity-20" />
          <p>Please select a course above to view its assessments.</p>
        </div>
      )}
    </div>
  );
}
