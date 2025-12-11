"use client";

import React from "react";
import { useGetInstructorSchedule } from "@/lib/api/schedule/schedule.hooks"; // Import the hook
import { Card } from "@/components/ui/card";
import { Loader2, CalendarDays, MapPin, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function InstructorSchedulePage() {

  const { data: events, isLoading } = useGetInstructorSchedule();

  const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];
  const timeSlots = Array.from({ length: 11 }, (_, i) => i + 8); // 8 AM to 6 PM

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col p-6 space-y-6 w-full animate-in fade-in duration-500">
      
     
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">My Weekly Schedule</h1>
          <p className="text-muted-foreground">View your classes and locations for the semester.</p>
        </div>
        <Badge variant="outline" className="px-4 py-2 gap-2 text-sm font-medium bg-background">
            <CalendarDays className="w-4 h-4" />
            Active Semester
        </Badge>
      </div>

      <Card className="overflow-hidden border border-border shadow-sm bg-card">
        <div className="overflow-x-auto">
          <div className="min-w-[800px] grid grid-cols-[100px_repeat(5,1fr)] bg-muted/20">
            
            <div className="p-4 border-b border-r border-border bg-background font-semibold text-center text-muted-foreground">
                Time
            </div>
            {days.map(day => (
                <div key={day} className="p-4 border-b border-r border-border bg-background font-bold text-center text-foreground uppercase tracking-wider text-xs">
                    {day}
                </div>
            ))}

            {timeSlots.map((hour) => (
              <React.Fragment key={hour}>
                <div className="p-4 border-b border-r border-border bg-background text-xs font-medium text-muted-foreground text-center relative h-[120px]">
                    <span className="relative -top-2">{hour}:00</span>
                </div>

                {days.map((day) => {
            
                  const classInSlot = events?.find((e) => {
                    if (e.dayOfWeek !== day) return false;
                    const startHour = parseInt(e.startTime.split(":")[0]);
                    return startHour === hour;
                  });

                  return (
                    <div key={`${day}-${hour}`} className="border-b border-r border-border relative p-1 transition-colors hover:bg-muted/30">
                      {classInSlot && (
                        <div className={`
                            absolute inset-1 rounded-lg p-3 border shadow-sm flex flex-col justify-between
                            ${classInSlot.color || "bg-primary/10 border-primary/20 text-primary"}
                            cursor-pointer hover:shadow-md transition-all hover:scale-[1.02] z-10
                        `}>
                            <div>
                                <div className="font-bold text-sm leading-tight break-words">{classInSlot.courseCode}</div>
                                <div className="text-xs opacity-90 line-clamp-2 mt-1 font-medium">{classInSlot.courseName}</div>
                                <div className="text-[10px] opacity-75 mt-0.5">{classInSlot.sectionName}</div>
                            </div>
                            
                            <div className="space-y-1 mt-2">
                                <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wide opacity-80">
                                    <MapPin className="w-3 h-3" />
                                    {classInSlot.room || "TBA"}
                                </div>
                                <div className="flex items-center gap-1.5 text-[10px] font-mono opacity-80">
                                    <Clock className="w-3 h-3" />
                                    {classInSlot.startTime.slice(0, 5)} - {classInSlot.endTime.slice(0, 5)}
                                </div>
                            </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}