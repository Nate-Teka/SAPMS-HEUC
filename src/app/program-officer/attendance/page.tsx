"use client";

import React, { useState, useMemo } from "react";
import { useGetTodaysClasses, useMarkInstructor } from "@/lib/api/po-officer/officer.hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  MapPin, 
  User, 
  Save, 
  AlertTriangle,
  History
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function OfficerAttendancePage() {
  const { data: classes, isLoading, refetch } = useGetTodaysClasses();
  const { mutateAsync: markStatus, isPending: isSaving } = useMarkInstructor();

  const [drafts, setDrafts] = useState<Record<number, string>>({});
  
  const now = new Date();
  const currentTimeStr = now.toTimeString().slice(0, 5); 

  const categorizedClasses = useMemo(() => {
    if (!classes) return { live: [], pendingAction: [], upcoming: [], completed: [] };

    const live: any[] = [];
    const pendingAction: any[] = [];
    const upcoming: any[] = [];
    const completed: any[] = [];

    classes.forEach((cls) => {
      // Determine effective status (Draft takes priority over DB)
      const currentStatus = drafts[cls.courseOfferingId] || cls.status;
      const isDrafted = !!drafts[cls.courseOfferingId];
      const isSaved = cls.status !== "PENDING";

      // If marked (either saved DB or local draft), it goes to completed/reviewed view
      if (isSaved || isDrafted) {
        // However, we want to keep unsaved drafts visible in their time slots until saved
        // but for organization, let's keep them in their time buckets
      }

      if (currentStatus !== "PENDING" && !isDrafted) {
         completed.push(cls);
         return;
      }

      if (cls.endTime < currentTimeStr) {
        pendingAction.push(cls);
      } else if (cls.startTime <= currentTimeStr && cls.endTime >= currentTimeStr) {
        live.push(cls);
      } else {
        upcoming.push(cls);
      }
    });

    return { live, pendingAction, upcoming, completed };
  }, [classes, drafts, currentTimeStr]);

  const handleMarkDraft = (id: number, status: string) => {
    setDrafts((prev) => ({ ...prev, [id]: status }));
  };

  const handleSaveAll = async () => {
    const idsToUpdate = Object.keys(drafts);
    if (idsToUpdate.length === 0) return;

    try {

      await Promise.all(
        idsToUpdate.map((id) => 
          markStatus({ 
            courseOfferingId: Number(id), 
            status: drafts[Number(id)] 
          })
        )
      );
      
      toast.success(`Saved attendance for ${idsToUpdate.length} instructors.`);
      setDrafts({}); 
      refetch(); 
    } catch (error) {
      toast.error("Failed to save some records. Please try again.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const draftCount = Object.keys(drafts).length;

  return (
    <ScrollArea className="h-[calc(100vh-64px)] w-full">
      <div className="flex flex-col p-6 max-w-5xl mx-auto w-full space-y-8 pb-24">
        
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Instructor Attendance</h1>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>{format(new Date(), "EEEE, MMMM do, yyyy")}</span>
            <span className="text-xs bg-muted px-2 py-0.5 rounded">
              Current Time: {format(new Date(), "h:mm a")}
            </span>
          </div>
        </div>

        {categorizedClasses.pendingAction.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-amber-600">
              <AlertTriangle className="h-5 w-5" />
              <h2 className="font-semibold">Review Required (Time Ended)</h2>
            </div>
            <div className="grid gap-4">
              {categorizedClasses.pendingAction.map((cls) => (
                <AttendanceCard 
                  key={cls.courseOfferingId} 
                  cls={cls} 
                  draftStatus={drafts[cls.courseOfferingId]}
                  onMark={handleMarkDraft}
                  isOverdue={true}
                />
              ))}
            </div>
          </div>
        )}

        <Separator />

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-blue-600">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
            </span>
            <h2 className="font-semibold">Happening Now</h2>
          </div>
          {categorizedClasses.live.length === 0 ? (
            <p className="text-sm text-muted-foreground italic">No classes in session right now.</p>
          ) : (
            <div className="grid gap-4">
              {categorizedClasses.live.map((cls) => (
                <AttendanceCard 
                  key={cls.courseOfferingId} 
                  cls={cls} 
                  draftStatus={drafts[cls.courseOfferingId]}
                  onMark={handleMarkDraft}
                />
              ))}
            </div>
          )}
        </div>

        <Separator />

        <div className="space-y-4 opacity-80 hover:opacity-100 transition-opacity">
          <h2 className="font-semibold text-muted-foreground">Upcoming Today</h2>
          {categorizedClasses.upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground italic">No more classes scheduled.</p>
          ) : (
            <div className="grid gap-4">
               {categorizedClasses.upcoming.map((cls) => (
                <AttendanceCard 
                  key={cls.courseOfferingId} 
                  cls={cls} 
                  draftStatus={drafts[cls.courseOfferingId]}
                  onMark={handleMarkDraft}
                />
              ))}
            </div>
          )}
        </div>

        <Separator />

        {categorizedClasses.completed.length > 0 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-muted-foreground flex items-center gap-2">
              <History className="h-4 w-4" /> Completed
            </h2>
            <div className="grid gap-2 opacity-60">
               {categorizedClasses.completed.map((cls) => (
                 <div key={cls.courseOfferingId} className="flex justify-between items-center p-3 border rounded-lg bg-muted/20">
                    <span className="font-medium">{cls.courseTitle}</span>
                    <Badge variant={cls.status === "PRESENT" ? "primary" : "destructive"}>
                      {cls.status}
                    </Badge>
                 </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {draftCount > 0 && (
        <div className="fixed bottom-6 left-0 right-0 z-50 flex justify-center px-4 animate-in slide-in-from-bottom-4">
          <div className="bg-foreground text-background rounded-full px-6 py-3 shadow-2xl flex items-center gap-6">
            <div className="flex flex-col">
              <span className="font-bold">{draftCount} Changes Pending</span>
              <span className="text-xs text-muted-foreground/80">Don't forget to save!</span>
            </div>
            <Button 
              onClick={handleSaveAll} 
              disabled={isSaving}
              size="lg"
              className="rounded-full font-bold bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2"/> : <Save className="h-4 w-4 mr-2" />}
              Save All Changes
            </Button>
          </div>
        </div>
      )}
    </ScrollArea>
  );
}

function AttendanceCard({ cls, draftStatus, onMark, isOverdue }: any) {

  const currentStatus = draftStatus || cls.status;
  const isPending = currentStatus === "PENDING";

  return (
    <Card className={`overflow-hidden transition-all ${isOverdue ? "border-amber-400 bg-amber-50/10" : "hover:border-primary/50"}`}>
      <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className={`font-mono text-xs px-2 py-0.5 rounded font-bold ${isOverdue ? "bg-amber-100 text-amber-800" : "bg-muted text-foreground"}`}>
              {cls.startTime.substring(0, 5)} - {cls.endTime.substring(0, 5)}
            </span>
            <Badge variant="outline" className="border-primary/20 text-primary">
              {cls.roomNumber || "No Room"}
            </Badge>
            {isOverdue && <Badge variant="destructive" className="text-[10px]">Ended</Badge>}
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

        <div className="flex items-center gap-3 shrink-0">

           <Button 
             variant={currentStatus === "PRESENT" ? "primary" : "outline"}
             className={currentStatus === "PRESENT" ? "bg-emerald-600 hover:bg-emerald-700" : "hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200"}
             onClick={() => onMark(cls.courseOfferingId, "PRESENT")}
           >
             <CheckCircle2 className="w-4 h-4 mr-2" />
             Present
           </Button>

           <Button 
             variant={currentStatus === "ABSENT" ? "destructive" : "outline"}
             className={currentStatus === "ABSENT" ? "" : "hover:bg-red-50 hover:text-red-600 hover:border-red-200"}
             onClick={() => onMark(cls.courseOfferingId, "ABSENT")}
           >
             <XCircle className="w-4 h-4 mr-2" />
             Absent
           </Button>
        </div>

      </CardContent>
    </Card>
  );
}