"use client";

import React, { useMemo } from "react";
import {
  useGetStudentStats,
  useDownloadTranscript,
} from "@/lib/api/student/student.hooks";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  ArrowRight,
  BookOpen,
  Download,
  GraduationCap,
  Clock,
  Calendar,
  FileText,
  CreditCard,
  LibraryBig
} from "lucide-react";
import Link from "next/link";
import GPAStatsCard from "@/components/domain/student/GPAStatsCard";
import WeeklySchedule from "@/components/domain/student/WeeklySchedule";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function StudentDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetStudentStats();
  const { mutate: downloadTranscript, isPending: dlLoading } = useDownloadTranscript();

  const creditsEarned = stats?.totalCreditsEarned || 85;
  const totalCreditsRequired = 120;
  const progressPercentage = Math.min((creditsEarned / totalCreditsRequired) * 100, 100);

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
      <div className="flex h-[80vh] items-center justify-center flex-col gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Loading academic profile...</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-64px)] w-full">    
      
      <div className="flex flex-col p-6 md:p-8 space-y-8 w-full animate-in fade-in duration-500 bg-background/50 min-h-screen">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b pb-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <GraduationCap className="h-8 w-8 text-primary" />
            Student Portal
          </h1>
          <p className="text-muted-foreground text-lg">
            Welcome back! Here is your academic overview for this semester.
          </p>
        </div>
        <Button
          onClick={handleDownload}
          variant="outline"
          disabled={dlLoading}
          className="shrink-0 gap-2 shadow-sm"
        >
          {dlLoading ? <Loader2 className="animate-spin w-4 h-4" /> : <Download className="w-4 h-4" />}
          Download Transcript
        </Button>
      </div>

      <GPAStatsCard stats={stats} isLoading={statsLoading} />

      <div className="grid gap-6 lg:grid-cols-3 xl:grid-cols-4">
        
        <div className="lg:col-span-2 xl:col-span-3 space-y-6">
          <WeeklySchedule />
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             <QuickLinkCard icon={BookOpen} title="My Courses" href="/student/courses" color="text-blue-600" bg="bg-blue-50 dark:bg-blue-900/20" />
             <QuickLinkCard icon={FileText} title="Grade Report" href="#" color="text-emerald-600" bg="bg-emerald-50 dark:bg-emerald-900/20" />
             <QuickLinkCard icon={CreditCard} title="Tuition Fees" href="#" color="text-purple-600" bg="bg-purple-50 dark:bg-purple-900/20" />
             <QuickLinkCard icon={LibraryBig} title="Library" href="#" color="text-amber-600" bg="bg-amber-50 dark:bg-amber-900/20" />
          </div>
        </div>

        <div className="space-y-6">
          
          <Card className="border-l-4 border-l-emerald-500 shadow-sm overflow-hidden">
            <CardHeader className="pb-2 bg-emerald-50/50 dark:bg-emerald-900/10">
              <CardTitle className="text-sm font-semibold text-emerald-800 dark:text-emerald-400 flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Academic Standing
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-foreground">Good Standing</div>
              <p className="text-xs text-muted-foreground mt-1">
                Your GPA ({stats?.cumulativeGPA?.toFixed(2)}) meets the requirement for graduation eligibility.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Degree Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between text-sm font-medium mb-2">
                 <span>{creditsEarned} Credits</span>
                 <span className="text-muted-foreground">/ {totalCreditsRequired}</span>
              </div>
              <Progress value={progressPercentage} className="h-2" />
              <p className="text-xs text-muted-foreground mt-3 text-right">
                 {progressPercentage.toFixed(0)}% Completed
              </p>
            </CardContent>
          </Card>

          <Card className="bg-primary text-primary-foreground shadow-lg border-none">
             <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium opacity-90 flex items-center gap-2">
                   <Clock className="h-4 w-4" /> Up Next
                </CardTitle>
             </CardHeader>
             <CardContent>
                <div className="text-xl font-bold">Introduction to AI</div>
                <div className="text-sm opacity-80 mt-1">Room 304 • 10:00 AM</div>
                <Badge variant="secondary" className="mt-3 bg-white/20 text-white hover:bg-white/30 border-none">
                   In 45 mins
                </Badge>
             </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-2">
               <CardTitle className="text-sm font-medium text-muted-foreground">Current Enrollment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                     <BookOpen className="h-4 w-4 text-blue-500" />
                     <span className="text-sm font-medium">Courses</span>
                  </div>
                  <span className="text-lg font-bold">
                     {stats?.currentSemesterCredits ? Math.ceil(stats.currentSemesterCredits / 3) : 0}
                  </span>
               </div>
               <Separator />
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                     <FileText className="h-4 w-4 text-purple-500" />
                     <span className="text-sm font-medium">Credits</span>
                  </div>
                  <span className="text-lg font-bold">{stats?.currentSemesterCredits || 0}</span>
               </div>
               <Link href="/student/courses" className="block pt-2">
                  <Button variant="outline" size="sm" className="w-full text-xs">
                     View Schedule Details <ArrowRight className="ml-2 h-3 w-3" />
                  </Button>
               </Link>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
    </ScrollArea>
  );
}

function QuickLinkCard({ icon: Icon, title, href, color, bg }: any) {
   return (
      <Link href={href}>
         <Card className="group hover:shadow-md transition-all border-none bg-card hover:bg-muted/50 cursor-pointer h-full">
            <CardContent className="p-4 flex flex-col items-center justify-center gap-3 text-center h-full">
               <div className={`h-10 w-10 rounded-full flex items-center justify-center ${bg} ${color} group-hover:scale-110 transition-transform`}>
                  <Icon className="h-5 w-5" />
               </div>
               <span className="text-xs font-semibold text-muted-foreground group-hover:text-foreground">{title}</span>
            </CardContent>
         </Card>
      </Link>
   )
}