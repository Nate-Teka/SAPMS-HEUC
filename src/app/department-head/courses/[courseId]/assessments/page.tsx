"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api/client";
import AssessmentManager from "@/components/domain/assessment/AssessmentManager";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, GraduationCap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const useGetCourseDetails = (courseId: number) => {
  return useQuery({
    queryKey: ["course", courseId],
    queryFn: async () => {
      const res = await apiClient.get(`/api/courses/${courseId}`);
      return res.data;
    },
    enabled: !!courseId,
  });
};

export default function ManageAssessmentsPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = Number(params.courseId);

  const { data: course, isLoading } = useGetCourseDetails(courseId);

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col p-6 space-y-8 animate-in fade-in duration-500 max-w-6xl mx-auto">
      
      <div className="flex flex-col gap-4">
        <div>
          <Button 
            variant="ghost" 
            className="pl-0 gap-2 text-muted-foreground hover:text-foreground"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-4 w-4" /> Back to Course List
          </Button>
        </div>
        
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-100 rounded-lg text-blue-700">
                    <BookOpen className="h-6 w-6" />
                </div>
                <h1 className="text-3xl font-bold tracking-tight">
                    {course?.title || "Course Assessments"}
                </h1>
            </div>
            <div className="flex items-center gap-4 text-muted-foreground ml-1">
                <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded text-xs font-medium text-slate-700">
                    {course?.courseCode}
                </span>
                <span className="text-sm">Credit Hours: {course?.credits}</span>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-2 p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-sm max-w-sm">
            <GraduationCap className="h-5 w-5 shrink-0" />
            <p>
              Assessments created here will apply to <strong>all sections</strong> of this course automatically.
            </p>
          </div>
        </div>
      </div>

      <div className="h-px bg-border" />

      <AssessmentManager 
        courseOfferingId={courseId} 
        courseCode={course?.courseCode || ""} 
      />
    </div>
  );
}