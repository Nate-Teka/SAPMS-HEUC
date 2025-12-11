import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, BookOpen, TrendingUp } from "lucide-react";
import { StudentDashboardStats } from "@/lib/api/student/student.types";

interface GPAStatsCardProps {
  stats?: StudentDashboardStats;
  isLoading: boolean;
}

export default function GPAStatsCard({ stats, isLoading }: GPAStatsCardProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-3 mb-8 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-muted/20 rounded-xl border border-border/40" />
        ))}
      </div>
    );
  }

  // Helper to determine color based on GPA
  const getGPAColor = (gpa: number) => {
    if (gpa >= 3.5) return "text-emerald-600";
    if (gpa >= 3.0) return "text-blue-600";
    if (gpa >= 2.0) return "text-amber-600";
    return "text-red-500";
  };

  return (
    <div className="grid gap-4 md:grid-cols-3 mb-8">
      {/* 1. Semester GPA */}
      <Card className="border-l-4 border-l-blue-500 shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="pt-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Semester GPA</p>
              <h3 className={`text-3xl font-bold mt-2 ${getGPAColor(stats?.semesterGPA || 0)}`}>
                {stats?.semesterGPA?.toFixed(2) || "0.00"}
              </h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Based on <span className="font-semibold text-foreground">{stats?.currentSemesterCredits || 0}</span> credits this term
          </p>
        </CardContent>
      </Card>

      {/* 2. Cumulative GPA (CGPA) */}
      <Card className="border-l-4 border-l-purple-500 shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="pt-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Cumulative GPA</p>
              <h3 className={`text-3xl font-bold mt-2 ${getGPAColor(stats?.cumulativeGPA || 0)}`}>
                {stats?.cumulativeGPA?.toFixed(2) || "0.00"}
              </h3>
            </div>
            <div className="p-2 bg-purple-50 rounded-lg">
              <GraduationCap className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Overall academic standing
          </p>
        </CardContent>
      </Card>

      {/* 3. Total Credits */}
      <Card className="border-l-4 border-l-emerald-500 shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="pt-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Credits</p>
              <h3 className="text-3xl font-bold mt-2 text-foreground">
                {stats?.totalCreditsEarned || 0}
              </h3>
            </div>
            <div className="p-2 bg-emerald-50 rounded-lg">
              <BookOpen className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Total credit hours earned so far
          </p>
        </CardContent>
      </Card>
    </div>
  );
}