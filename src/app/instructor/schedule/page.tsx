"use client";

import React, { useState, useEffect } from "react";
import { useGetInstructorSchedule } from "@/lib/api/schedule/schedule.hooks";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Loader2, CalendarDays, MapPin, Clock, Users, ClipboardCheck, MoreHorizontal } from "lucide-react";

const START_HOUR = 8;
const PIXELS_PER_HOUR = 80; 

const getMinutesFromStart = (timeStr: string) => {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return (hours - START_HOUR) * 60 + minutes;
};

export default function InstructorSchedulePage() {
  const { data: events, isLoading } = useGetInstructorSchedule();
  const [selectedClass, setSelectedClass] = useState<any | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];
  const currentDayIndex = new Date().getDay() - 1; 

  const currentHour = currentTime.getHours();
  const currentMin = currentTime.getMinutes();
  const isWithinSchoolHours = currentHour >= START_HOUR && currentHour < 19; 
  const currentTopPosition = ((currentHour - START_HOUR) * 60 + currentMin) * (PIXELS_PER_HOUR / 60);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-64px)] w-full">
    <div className="flex flex-col h-[calc(100vh-64px)] w-full bg-background">
      <div className="flex items-center justify-between p-6 border-b">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Weekly Schedule</h1>
          <p className="text-muted-foreground">Manage your classes and viewing timings.</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="px-3 py-1 h-9 gap-2 bg-secondary/50">
            <CalendarDays className="w-4 h-4" />
            Fall Semester 2024
          </Badge>
          <Button variant="primary" size="sm" onClick={() => setCurrentTime(new Date())}>
            Jump to Today
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 w-full">
        <div className="p-6 min-w-[800px]">
          <Card className="rounded-xl border shadow-sm overflow-hidden bg-card">
            
            <div className="grid grid-cols-[80px_repeat(5,1fr)] border-b divide-x bg-muted/30">
              <div className="p-4 text-xs font-semibold text-muted-foreground text-center flex items-center justify-center">
                GMT+3
              </div>
              {days.map((day, index) => (
                <div 
                  key={day} 
                  className={`p-3 text-center transition-colors ${
                    index === currentDayIndex ? "bg-primary/5" : ""
                  }`}
                >
                  <div className={`text-xs font-bold tracking-wider mb-1 ${
                    index === currentDayIndex ? "text-primary" : "text-muted-foreground"
                  }`}>
                    {day}
                  </div>
                </div>
              ))}
            </div>

            <div className="relative grid grid-cols-[80px_repeat(5,1fr)] divide-x">
              
              <div className="bg-background relative">
                {Array.from({ length: 11 }, (_, i) => START_HOUR + i).map((hour) => (
                  <div 
                    key={hour} 
                    className="h-[80px] border-b text-xs text-muted-foreground relative"
                  >
                    <span className="absolute -top-2.5 right-3 bg-background px-1 z-10">
                      {hour}:00
                    </span>
                  </div>
                ))}
              </div>

              {days.map((day, dayIndex) => (
                <div key={day} className={`relative bg-background ${dayIndex === currentDayIndex ? "bg-primary/[0.02]" : ""}`}>
                  
                  {Array.from({ length: 11 }).map((_, i) => (
                    <div key={i} className="h-[80px] border-b border-dashed border-muted/50 w-full" />
                  ))}

                  {dayIndex === currentDayIndex && isWithinSchoolHours && (
                    <div 
                      className="absolute w-full border-t-2 border-red-500 z-20 pointer-events-none flex items-center"
                      style={{ top: `${currentTopPosition}px` }}
                    >
                      <div className="absolute -left-1.5 w-3 h-3 bg-red-500 rounded-full" />
                    </div>
                  )}

                  {events
                    ?.filter((e) => e.dayOfWeek === day)
                    .map((event, idx) => {
                      const startMinutes = getMinutesFromStart(event.startTime);
                      const endMinutes = getMinutesFromStart(event.endTime);
                      const durationMinutes = endMinutes - startMinutes;
                      const height = (durationMinutes / 60) * PIXELS_PER_HOUR;
                      const top = (startMinutes / 60) * PIXELS_PER_HOUR;

                      return (
                        <div
                          key={`${day}-${idx}`}
                          onClick={() => setSelectedClass(event)}
                          className={`
                            absolute left-1 right-1 rounded-md border-l-4 p-2 text-xs shadow-sm cursor-pointer
                            hover:brightness-95 transition-all hover:scale-[1.02] hover:z-30 group
                            ${event.color ? `bg-${event.color}-50 border-${event.color}-500` : "bg-blue-50 border-blue-600 text-blue-900"}
                          `}
                          style={{
                            top: `${top}px`,
                            height: `${height}px`,
                          }}
                        >
                          <div className="font-semibold truncate">{event.courseCode}</div>
                          <div className="truncate opacity-80 mb-1">{event.courseName}</div>
                          <div className="flex items-center gap-1 opacity-70 font-mono text-[10px]">
                            <MapPin className="w-3 h-3" /> {event.room}
                          </div>
                        </div>
                      );
                    })}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </ScrollArea>

      <Sheet open={!!selectedClass} onOpenChange={() => setSelectedClass(null)}>
        <SheetContent className="w-[400px] sm:w-[540px]">
            {selectedClass && (
                <>
                <SheetHeader className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                         <Badge variant="outline">{selectedClass.courseCode}</Badge>
                         <Badge>{selectedClass.sectionName}</Badge>
                    </div>
                    <SheetTitle className="text-2xl">{selectedClass.courseName}</SheetTitle>
                    <SheetDescription className="flex items-center gap-4 mt-2">
                        <span className="flex items-center gap-1"><Clock className="w-4 h-4"/> {selectedClass.startTime.slice(0,5)} - {selectedClass.endTime.slice(0,5)}</span>
                        <span className="flex items-center gap-1"><MapPin className="w-4 h-4"/> {selectedClass.room}</span>
                    </SheetDescription>
                </SheetHeader>

                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <Button className="h-24 flex flex-col gap-2" variant="outline">
                            <ClipboardCheck className="w-6 h-6" />
                            Take Attendance
                        </Button>
                        <Button className="h-24 flex flex-col gap-2" variant="outline">
                            <Users className="w-6 h-6" />
                            View Roster
                        </Button>
                    </div>

                    <Card className="p-4 mt-4 bg-muted/30">
                        <h4 className="font-semibold mb-2 text-sm">Next Upcoming Task</h4>
                        <div className="flex justify-between items-center text-sm">
                            <span>Midterm Exam Grading</span>
                            <Badge variant="secondary">Due in 2 days</Badge>
                        </div>
                    </Card>
                </div>

                <SheetFooter className="absolute bottom-4 right-4">
                    <Button variant="ghost" onClick={() => setSelectedClass(null)}>Close</Button>
                </SheetFooter>
                </>
            )}
        </SheetContent>
      </Sheet>
    </div>
    </ScrollArea>
  );
}