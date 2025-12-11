"use client";

import React from "react";
import { useGetTodaysClasses, useMarkInstructor } from "@/lib/api/po-officer/officer.hooks";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, XCircle, Clock, MapPin, User } from "lucide-react";
import { format } from "date-fns";

export default function OfficerAttendancePage() {
  const { data: classes, isLoading } = useGetTodaysClasses();
  const { mutate: markStatus, isPending } = useMarkInstructor();

  const handleMark = (id: number, status: string) => {
    markStatus({ courseOfferingId: id, status });
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PRESENT": return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "ABSENT": return "bg-red-100 text-red-700 border-red-200";
      default: return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="flex flex-col p-6 max-w-4xl mx-auto w-full animate-in fade-in duration-500">
      
      <div className="flex flex-col gap-2 mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Instructor Attendance</h1>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span>{format(new Date(), "EEEE, MMMM do, yyyy")}</span>
        </div>
      </div>

      <div className="space-y-4">
        {classes?.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">
            No classes scheduled for today.
          </div>
        ) : (
          classes?.map((cls) => (
            <Card key={cls.courseOfferingId} className="overflow-hidden border-l-4 border-l-primary">
              <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded text-foreground">
                      {cls.startTime.substring(0, 5)} - {cls.endTime.substring(0, 5)}
                    </span>
                    <Badge variant="outline" className="border-primary/20 text-primary">
                      {cls.roomNumber || "No Room"}
                    </Badge>
                  </div>
                  <h3 className="font-bold text-lg">{cls.courseTitle}</h3>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5" /> {cls.instructorName}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {cls.sectionName}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {cls.status === "PENDING" ? (
                    <>
                      <Button 
                        onClick={() => handleMark(cls.courseOfferingId, "PRESENT")}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
                        disabled={isPending}
                      >
                        <CheckCircle2 className="w-4 h-4" /> Present
                      </Button>
                      <Button 
                        onClick={() => handleMark(cls.courseOfferingId, "ABSENT")}
                        variant="outline"
                        className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 gap-2"
                        disabled={isPending}
                      >
                        <XCircle className="w-4 h-4" /> Absent
                      </Button>
                    </>
                  ) : (
                    <div className="flex items-center gap-3">
                      <Badge className={`text-sm px-3 py-1 ${getStatusColor(cls.status)}`}>
                        {cls.status}
                      </Badge>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-xs text-muted-foreground hover:text-foreground h-8"
                        onClick={() => handleMark(cls.courseOfferingId, "PENDING")}
                      >
                        Undo
                      </Button>
                    </div>
                  )}
                </div>

              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}