"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useGetCourseAssessments,
  useCreateAssessment,
  useDeleteAssessment,
} from "@/lib/api/assessment/assessment.hooks";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Trash2, Plus, Lock } from "lucide-react"; // Added Lock icon
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface AssessmentManagerProps {
  courseId: number;
  courseCode: string; // For display
  isInstructor?: boolean; // Flag to change behavior
}

type AssessmentFormValues = {
  name: string;
  type: string;
  maxScore: number;
  weightPercent: number; // User inputs 20 for 20%
};

export default function AssessmentManager({ courseId, courseCode, isInstructor = true }: AssessmentManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { data: assessments, isLoading } = useGetCourseAssessments(courseId);
  
  const { mutate: createAssessment, isPending: isCreating } = useCreateAssessment(() => {
    setIsOpen(false);
    reset();
  });
  
  const { mutate: deleteAssessment } = useDeleteAssessment();

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<AssessmentFormValues>({
    defaultValues: { type: "Quiz" } // Default to Quiz for instructors
  });

  // Calculate Totals
  const totalWeightDecimal = assessments?.reduce((sum, a) => sum + a.weight, 0) || 0;
  const totalWeightPercent = Math.round(totalWeightDecimal * 100);
  const isFull = totalWeightPercent >= 100;

  const onSubmit = (data: AssessmentFormValues) => {
    // Instructor Logic: Cannot exceed 100% total
    if (totalWeightPercent + Number(data.weightPercent) > 100) {
        toast.error("Total weight cannot exceed 100%");
        return;
    }

    createAssessment({
      courseId,
      name: data.name,
      type: data.type,
      maxScore: Number(data.maxScore),
      weight: Number(data.weightPercent) / 100, // Convert 20 -> 0.2
      isBase: !isInstructor, // Instructors create non-base assessments
      description: isInstructor ? "Instructor created assessment" : "Core Department Assessment",
    });
  };

  const handleDelete = (id: number, isBase: boolean) => {
    if (isInstructor && isBase) {
        toast.error("You cannot delete a Core Department Assessment.");
        return;
    }
    if (confirm("Are you sure? This will delete all student grades associated with this assessment.")) {
        deleteAssessment(id);
    }
  };

  if (isLoading) return <div>Loading Assessment Data...</div>;

  return (
    <div className="flex flex-col p-6 md:p-8 space-y-8 animate-in fade-in duration-500 w-full">

      {/* 1. Header & Stats */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Assessments & Grading</h2>
          <p className="text-sm text-muted-foreground">
            Manage the grading structure for {courseCode}.
          </p>
        </div>
        
        {/* Weight Progress Bar */}
        <div className="w-full md:w-64 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-medium">Allocated Weight</span>
            <span className={totalWeightPercent > 100 ? "text-red-500 font-bold" : "text-muted-foreground"}>
              {totalWeightPercent}% / 100%
            </span>
          </div>
          <Progress 
            value={totalWeightPercent} 
            className={`h-2 ${totalWeightPercent > 100 ? "bg-red-100 [&>div]:bg-red-500" : ""}`} 
          />
        </div>
      </div>

      {/* 2. Assessment List Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4 border-b">
          <div>
            <CardTitle className="text-lg">Assessment Components</CardTitle>
            <CardDescription>
                {isInstructor 
                    ? "Add quizzes, assignments, or projects to complete the grading scheme." 
                    : "Define the core assessments that all sections must follow."}
            </CardDescription>
          </div>
          
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button disabled={isFull} size="sm">
                <Plus className="h-4 w-4 mr-2" /> Add Assessment
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Assessment</DialogTitle>
                <DialogDescription>
                  Create a new graded component for your students.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input 
                    placeholder="e.g. Lab Quiz 1" 
                    {...register("name", { required: true })} 
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select onValueChange={(v) => setValue("type", v)} defaultValue="Quiz">
                      <SelectTrigger>
                        <SelectValue placeholder="Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Quiz">Quiz</SelectItem>
                        <SelectItem value="Assignment">Assignment</SelectItem>
                        <SelectItem value="Project">Project</SelectItem>
                        <SelectItem value="Lab">Lab</SelectItem>
                        <SelectItem value="Test">Test</SelectItem>
                        <SelectItem value="Final Exam">Final Exam</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Weight (%)</Label>
                    <div className="relative">
                        <Input 
                            type="number" 
                            step="0.1"
                            max={100 - totalWeightPercent} 
                            placeholder="e.g. 10"
                            {...register("weightPercent", { required: true, min: 0.1, max: 100 })} 
                        />
                        <span className="absolute right-3 top-2 text-sm text-muted-foreground">%</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Max Raw Score</Label>
                  <Input 
                    type="number" 
                    placeholder="e.g. 20" 
                    {...register("maxScore", { required: true, min: 1 })} 
                  />
                  <p className="text-[11px] text-muted-foreground">The total points available for this assessment.</p>
                </div>

                <DialogFooter>
                  <Button type="submit" disabled={isCreating}>
                    {isCreating ? "Saving..." : "Create Assessment"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>

        <CardContent className="p-0">
          {assessments?.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>No assessments defined yet.</p>
              <Button variant="primary" onClick={() => setIsOpen(true)}>Create the first one</Button>
            </div>
          ) : (
            <div className="overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-muted/50 text-muted-foreground">
                        <tr>
                            <th className="px-6 py-3 font-medium">Name</th>
                            <th className="px-6 py-3 font-medium">Type</th>
                            <th className="px-6 py-3 font-medium text-center">Max Score</th>
                            <th className="px-6 py-3 font-medium text-center">Weight</th>
                            <th className="px-6 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {assessments?.map((a) => (
                            <tr key={a.id} className="group hover:bg-muted/30 transition-colors">
                                <td className="px-6 py-4 font-medium flex items-center gap-2">
                                    {a.name}
                                    {a.isBase && (
                                        <Badge variant="secondary" className="text-[10px] h-5 px-1.5 bg-blue-50 text-blue-700 border-blue-200">
                                            CORE
                                        </Badge>
                                    )}
                                </td>
                                <td className="px-6 py-4">
                                    <Badge variant="outline" className="font-normal text-muted-foreground">
                                        {a.type}
                                    </Badge>
                                </td>
                                <td className="px-6 py-4 text-center">{a.maxScore}</td>
                                <td className="px-6 py-4 text-center font-semibold text-foreground">
                                    {(a.weight * 100).toFixed(0)}%
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className={`h-8 w-8 ${
                                            a.isBase && isInstructor 
                                                ? "text-muted-foreground cursor-not-allowed opacity-50" 
                                                : "text-red-500 hover:bg-red-50 hover:text-red-600"
                                        }`}
                                        onClick={() => handleDelete(a.id, a.isBase)}
                                        disabled={a.isBase && isInstructor}
                                        title={a.isBase && isInstructor ? "Cannot delete core assessment" : "Delete assessment"}
                                    >
                                        {a.isBase && isInstructor ? (
                                            <Lock className="h-4 w-4" />
                                        ) : (
                                            <Trash2 className="h-4 w-4" />
                                        )}
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}