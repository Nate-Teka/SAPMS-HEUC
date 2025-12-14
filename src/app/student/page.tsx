"use client";

import React from "react";
import {
  useGetStudentStats,
  useDownloadTranscript,
} from "@/lib/api/student/student.hooks";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight, BookOpen } from "lucide-react";
import Link from "next/link";
import GPAStatsCard from "@/components/domain/student/GPAStatsCard";
import WeeklySchedule from "@/components/domain/student/WeeklySchedule"; // Import new component

export default function StudentDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetStudentStats();
  const { mutate: downloadTranscript, isPending: dlLoading } =
    useDownloadTranscript();

  const handleDownload = () => {
    downloadTranscript(undefined, {
      onSuccess: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "My_Transcript.pdf");
        document.body.appendChild(link);
        link.click();
      },
    });
  };

  if (statsLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col p-6 space-y-8 w-full animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Student Portal
          </h1>
          <p className="text-muted-foreground">
            Welcome back! Here is your academic overview.
          </p>
        </div>
        <Button
          onClick={handleDownload}
          variant="outline"
          disabled={dlLoading}
          className="shrink-0"
        >
          {dlLoading ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null}
          Download Transcript
        </Button>
      </div>

      <GPAStatsCard stats={stats} isLoading={statsLoading} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 h-full">
          <WeeklySchedule />
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
            <h3 className="font-semibold text-lg mb-2">My Courses</h3>
            <p className="text-sm text-muted-foreground mb-4">
              You are currently enrolled in{" "}
              {stats?.currentSemesterCredits
                ? Math.ceil(stats.currentSemesterCredits / 3)
                : 0}{" "}
              courses this semester.
            </p>
            <Link href="/student/courses">
              <Button className="w-full gap-2">
                View All Courses <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="rounded-xl border bg-emerald-50/50 text-card-foreground shadow-sm p-6">
            <h3 className="font-semibold text-lg mb-2 text-emerald-900">
              Academic Status
            </h3>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-sm font-medium text-emerald-700">
                Good Standing
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Your GPA is above the requirement for Dean's List eligibility.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
