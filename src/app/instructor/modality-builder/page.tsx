"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api/client";
import API_CONFIG from "@/lib/api/config";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AssessmentManager from "@/components/domain/assessment/AssessmentManager"; 
import { Loader2, BookOpen, ChevronRight, ArrowLeft, GraduationCap, Calendar, MoreVertical } from "lucide-react";
import { InstructorCourse } from "@/lib/api/instructor/instructor.types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function InstructorAssessmentsPage() {
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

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
      if (seen.has(c.courseId)) return false;
      seen.add(c.courseId);
      return true;
    });
  }, [courses]);

  const selectedCourse = uniqueCourses.find(
    (c) => c.courseId.toString() === selectedCourseId
  );

  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full flex-col space-y-8 p-6 md:p-8 animate-in fade-in duration-500 bg-background/50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (selectedCourseId && selectedCourse) {
    return (
      <div className="flex flex-col h-full space-y-6 p-6 animate-in slide-in-from-right-4 duration-300">
    
        <div className="flex items-center gap-4 border-b pb-4">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => setSelectedCourseId(null)}
            className="h-9 w-9"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2">
              {selectedCourse.courseCode}
              <span className="text-muted-foreground font-normal">/ Assessments</span>
            </h2>
            <p className="text-sm text-muted-foreground">{selectedCourse.courseTitle}</p>
          </div>
        </div>

       
        <div className="flex-1">
          <AssessmentManager 
            courseOfferingId={selectedCourse.id} 
            courseCode={selectedCourse.courseCode}
            isInstructor={true}
          />
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-64px)]">
      <div className="flex flex-col p-6 space-y-8 max-w-7xl mx-auto animate-in fade-in duration-500">
        
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Assessments</h1>
          <p className="text-muted-foreground text-lg">
            Select a course to configure quizzes, assignments, and exams.
          </p>
        </div>

        {uniqueCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {uniqueCourses.map((course) => (
              <Card 
                key={course.courseId} 
                className="group relative overflow-hidden transition-all duration-300 hover:shadow-lg border-muted-foreground/10 hover:border-primary/50 cursor-pointer flex flex-col"
                onClick={() => setSelectedCourseId(course.courseId.toString())}
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-primary/0 group-hover:bg-primary transition-all duration-300" />
                
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <Badge variant="secondary" className="mb-2 font-mono text-xs">
                      {course.courseCode}
                    </Badge>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-muted-foreground">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View Details</DropdownMenuItem>
                        <DropdownMenuItem>Course Settings</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <CardTitle className="text-xl line-clamp-1 group-hover:text-primary transition-colors">
                    {course.courseTitle}
                  </CardTitle>
                </CardHeader>

                <CardContent className="flex-1 pb-4">
                  <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 opacity-70" />
                      <span>Bachelor's Program</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 opacity-70" />
                      <span>Spring 2024</span> 
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="pt-0 pb-4">
                   <Button 
                    variant="ghost" 
                    className="w-full justify-between hover:bg-primary/5 group-hover:text-primary pl-0"
                   >
                     Manage Assessments
                     <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                   </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-[50vh] border-2 border-dashed rounded-xl bg-muted/20 text-muted-foreground">
            <BookOpen className="w-12 h-12 mb-4 opacity-20" />
            <h3 className="text-lg font-medium">No Courses Found</h3>
            <p>You haven't been assigned any active courses yet.</p>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}
