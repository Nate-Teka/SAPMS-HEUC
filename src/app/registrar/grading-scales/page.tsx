"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Loader2,
  Edit,
  Scale,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Settings2
} from "lucide-react";

// UI Components
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

// Hooks & Types
import { useGetGradingScales, useUpdateGradingScale } from "@/lib/api/grading/grading.hooks";
import { GradingScale } from "@/lib/api/grading/grading.types";

// --- Validation Schema ---
const gradingSchema = z.object({
  letterGrade: z.string().min(1, "Letter Grade is required"),
  minScore: z.coerce.number().min(0).max(100),
  maxScore: z.coerce.number().min(0).max(100),
  gradePoint: z.coerce.number().min(0).max(4.0),
  description: z.string().optional(),
}).refine((data) => data.maxScore > data.minScore, {
  message: "Max score must be greater than Min score",
  path: ["maxScore"],
});

type GradingFormValues = z.infer<typeof gradingSchema>;

// Helper for Grade Colors
const getGradeBadgeVariant = (grade: string) => {
  const g = grade.toUpperCase();
  if (g.startsWith("A")) return "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200";
  if (g.startsWith("B")) return "bg-blue-100 text-blue-700 hover:bg-blue-100 border-blue-200";
  if (g.startsWith("C")) return "bg-yellow-100 text-yellow-700 hover:bg-yellow-100 border-yellow-200";
  if (g.startsWith("D")) return "bg-orange-100 text-orange-700 hover:bg-orange-100 border-orange-200";
  if (g.startsWith("F")) return "bg-red-100 text-red-700 hover:bg-red-100 border-red-200";
  return "bg-slate-100 text-slate-700 border-slate-200";
};

export default function GradingScalesPage() {
  const { data: scales, isLoading } = useGetGradingScales();
  const { mutate: updateScale, isPending: isUpdating } = useUpdateGradingScale();

  const [editingScale, setEditingScale] = useState<GradingScale | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<GradingFormValues>({
    resolver: zodResolver(gradingSchema) as any,
    defaultValues: {
      letterGrade: "",
      minScore: 0,
      maxScore: 0,
      gradePoint: 0,
      description: "",
    },
  });

  const handleEdit = (scale: GradingScale) => {
    setEditingScale(scale);
    form.reset({
      letterGrade: scale.letterGrade,
      minScore: scale.minScore,
      maxScore: scale.maxScore,
      gradePoint: scale.gradePoint,
      description: scale.description || "",
    });
    setIsDialogOpen(true);
  };

  const onSubmit = (values: GradingFormValues) => {
    if (!editingScale) return;

    updateScale(
      { id: editingScale.id, data: values as any },
      {
        onSuccess: () => {
          setIsDialogOpen(false);
          setEditingScale(null);
        },
      }
    );
  };

  // Derived Stats
  const totalGrades = scales?.length || 0;
  const passingGrades = scales?.filter(s => s.gradePoint > 0).length || 0;
  const highestGPA = scales ? Math.max(...scales.map(s => s.gradePoint)) : 0.0;

  if (isLoading) {
    return <GradingPageSkeleton />;
  }

  return (
    <div className="flex flex-col p-6 space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto w-full">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-primary/10 rounded-lg">
                <Scale className="h-6 w-6 text-primary" />
             </div>
             <h1 className="text-3xl font-bold tracking-tight">Grading Configuration</h1>
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl pl-[3.25rem]">
            Manage the university's standard grading scale. These settings define how GPA is calculated across all departments.
          </p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" className="gap-2">
                <Settings2 className="h-4 w-4" />
                History Log
            </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border shadow-sm bg-gradient-to-br from-white to-slate-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Definitions</CardTitle>
            <Scale className="h-4 w-4 text-primary opacity-70" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalGrades}</div>
            <p className="text-xs text-muted-foreground mt-1">Defined letter grades</p>
          </CardContent>
        </Card>

        <Card className="border shadow-sm bg-gradient-to-br from-white to-slate-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Passing Grades</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-600 opacity-70" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{passingGrades}</div>
            <p className="text-xs text-muted-foreground mt-1">Grades that earn credit</p>
          </CardContent>
        </Card>

        <Card className="border shadow-sm bg-gradient-to-br from-white to-slate-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Max GPA</CardTitle>
            <GraduationCap className="h-4 w-4 text-blue-600 opacity-70" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{highestGPA.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground mt-1">Highest achievable points</p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm border">
        <CardHeader className="bg-muted/30 border-b">
           <div className="flex justify-between items-center">
                <div>
                    <CardTitle>Grade Definitions</CardTitle>
                    <CardDescription>
                        Standard breakdown of scores to letter grades.
                    </CardDescription>
                </div>
           </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/10 hover:bg-muted/10">
                <TableHead className="w-[120px] pl-6">Letter Grade</TableHead>
                <TableHead>Score Range</TableHead>
                <TableHead>Grade Point</TableHead>
                <TableHead>Quality Description</TableHead>
                <TableHead className="text-right pr-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scales?.map((scale) => (
                <TableRow key={scale.id} className="group hover:bg-muted/40 transition-colors">
                  <TableCell className="pl-6">
                    <Badge variant="outline" className={`px-3 py-1 text-sm font-bold border ${getGradeBadgeVariant(scale.letterGrade)}`}>
                        {scale.letterGrade}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-slate-800 rounded-full" 
                                style={{ width: `${(scale.maxScore / 100) * 100}%` }}
                            />
                        </div>
                        <span className="font-mono text-xs text-muted-foreground">
                            {scale.minScore}-{scale.maxScore}%
                        </span>
                    </div>
                  </TableCell>
                  <TableCell>
                     <div className="flex items-center gap-2 font-medium">
                        <TrendingUp className="h-3 w-3 text-muted-foreground" />
                        {scale.gradePoint.toFixed(2)}
                     </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {scale.description || <span className="italic text-xs text-muted-foreground/50">No description</span>}
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleEdit(scale)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Adjust
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader className="pb-4 border-b">
            <DialogTitle className="flex items-center gap-2">
                <div className="p-2 bg-primary/10 rounded-full">
                    <Edit className="h-4 w-4 text-primary" />
                </div>
                Edit Grading Scale
            </DialogTitle>
            <DialogDescription>
              Adjusting the definition for grade <strong>{editingScale?.letterGrade}</strong>.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="letterGrade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Letter Grade</FormLabel>
                      <FormControl>
                        <Input {...field} className="font-bold font-mono" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gradePoint"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Grade Points (GPA)</FormLabel>
                      <FormControl>
                        <div className="relative">
                            <GraduationCap className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input type="number" step="0.01" {...field} className="pl-9" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-2">
                  <FormLabel>Score Range (%)</FormLabel>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="minScore"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-xs text-muted-foreground">Min</span>
                                <Input type="number" step="0.01" {...field} className="pl-10" />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="maxScore"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-xs text-muted-foreground">Max</span>
                                <Input type="number" step="0.01" {...field} className="pl-10" />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="e.g. Excellent performance" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter className="pt-4 border-t">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isUpdating}>
                  {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function GradingPageSkeleton() {
    return (
        <div className="container mx-auto p-6 space-y-8">
            <div className="flex justify-between items-center pb-6 border-b">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-4 w-96" />
                </div>
                <Skeleton className="h-10 w-32" />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
                {[1,2,3].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
            </div>
            <Skeleton className="h-[400px] rounded-xl" />
        </div>
    )
}