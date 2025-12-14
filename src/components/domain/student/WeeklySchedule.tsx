"use client";

import React from "react";
import { useGetStudentSchedule} from "@/lib/api/student/student.hooks";
import { StudentScheduleItem } from "@/lib/api/student/student.types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, User, CalendarDays } from "lucide-react";
import { format } from "date-fns";

export default function WeeklySchedule() {
  const { data: schedule, isLoading } = useGetStudentSchedule();

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const todayAbbr = format(new Date(), "EEE"); 
  
  const defaultTab = days.includes(todayAbbr) ? todayAbbr : "Mon";

  if (isLoading) {
    return <div className="h-64 bg-muted/10 animate-pulse rounded-xl" />;
  }

  const grouped = days.reduce((acc, day) => {
    acc[day] = schedule?.filter((s) => s.day === day) || [];
    acc[day].sort((a, b) => a.time.localeCompare(b.time));
    return acc;
  }, {} as Record<string, StudentScheduleItem[]>);

  return (
    <Card className="h-full border-l-4 border-l-primary shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <CalendarDays className="w-5 h-5 text-primary" />
          Weekly Schedule
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={defaultTab} className="w-full">
          <TabsList className="w-full justify-start h-auto p-1 bg-muted/20 mb-4">
            {days.map((day) => (
              <TabsTrigger
                key={day}
                value={day}
                className="flex-1 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-primary"
              >
                {day}
              </TabsTrigger>
            ))}
          </TabsList>

          {days.map((day) => (
            <TabsContent key={day} value={day} className="space-y-3 min-h-[200px]">
              {grouped[day].length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-muted-foreground bg-muted/5 rounded-lg border border-dashed">
                  <span className="text-sm">No classes scheduled.</span>
                </div>
              ) : (
                grouped[day].map((cls, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col md:flex-row md:items-center justify-between p-3 rounded-lg border bg-card hover:border-primary/40 transition-colors gap-3"
                  >
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5">
                          {cls.time}
                        </Badge>
                        <span className="text-sm font-bold text-foreground">{cls.courseCode}</span>
                      </div>
                      <span className="text-sm font-medium leading-tight">{cls.courseTitle}</span>
                    </div>
                    
                    <div className="flex items-center gap-4 text-xs text-muted-foreground shrink-0">
                      <div className="flex items-center gap-1 bg-muted/30 px-2 py-1 rounded">
                        <MapPin className="w-3 h-3" /> {cls.room}
                      </div>
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" /> {cls.instructor}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}