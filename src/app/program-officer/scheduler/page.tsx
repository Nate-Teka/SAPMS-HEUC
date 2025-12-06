"use client";

import * as React from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { 
  CalendarClock, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Search, 
  Trash2, 
  AlertCircle,
  Loader2
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Toaster } from "sonner";

// --- API Imports ---
import { useGetAllSemesters } from "@/lib/api/academic-semester/academic-semester.hooks";
import { useGetOfferingsBySemester, useUpdateSchedule } from "@/lib/api/courseOffering/course-offering.hooks";
import { CourseOfferingResponse, UpdateScheduleRequest } from "@/lib/api/courseOffering/courseOffering.types";

export default function ProgramOfficerScheduler() {
  const [selectedSemesterId, setSelectedSemesterId] = React.useState<number | null>(null);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [selectedOffering, setSelectedOffering] = React.useState<CourseOfferingResponse | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  // --- Data Fetching ---
  const { data: semesters, isLoading: isLoadingSemesters } = useGetAllSemesters();
  const { data: offerings, isLoading: isLoadingOfferings } = useGetOfferingsBySemester(selectedSemesterId!);

  // Default to current semester
  React.useEffect(() => {
    if (semesters) {
      const current = semesters.find((s) => s.isCurrent) || semesters[0];
      if (current) setSelectedSemesterId(current.id);
    }
  }, [semesters]);

  // Filter logic
  const filteredOfferings = offerings?.filter(o => 
    o.courseTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.courseCode.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="container mx-auto py-8 space-y-8">
      <Toaster position="top-center" richColors />
      
      {/* --- Header --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Schedule Management</h1>
          <p className="text-muted-foreground">Assign rooms and timeslots to planned offerings.</p>
        </div>
        
        {/* Semester Selector */}
        <div className="w-48">
            <Select 
                value={selectedSemesterId?.toString()} 
                onValueChange={(v) => setSelectedSemesterId(Number(v))}
                disabled={isLoadingSemesters}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Select Semester" />
                </SelectTrigger>
                <SelectContent>
                    {semesters?.map((s) => (
                        <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
      </div>

      {/* --- Main Table --- */}
      <Card>
        <CardHeader>
          <div className="flex justify-between gap-3 items-center">
            <CardTitle>Course Offerings</CardTitle>
            <div className="relative w-64">
              <Search className="absolute right-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Filter courses..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoadingOfferings ? (
             <div className="flex justify-center p-8"><Loader2 className="animate-spin h-8 w-8" /></div>
          ) : (
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Course</TableHead>
                    <TableHead>Instructor</TableHead>
                    <TableHead>Section</TableHead>
                    <TableHead>Contact Hrs</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {filteredOfferings.map((offering) => (
                    <TableRow key={offering.id}>
                    <TableCell>
                        <div className="font-medium">{offering.courseTitle}</div>
                        <div className="text-xs text-muted-foreground">{offering.courseCode}</div>
                    </TableCell>
                    <TableCell>{offering.instructorName}</TableCell>
                    <TableCell>{offering.sectionName}</TableCell>
                    <TableCell>{offering.contactHours}</TableCell>
                    <TableCell><StatusBadge status={offering.status} /></TableCell>
                    <TableCell className="text-right">
                        <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                                setSelectedOffering(offering);
                                setIsModalOpen(true);
                            }}
                        >
                            <CalendarClock className="mr-2 h-4 w-4" />
                            Manage
                        </Button>
                    </TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* --- Scheduler Modal --- */}
      {selectedOffering && (
        <SchedulerDialog 
            open={isModalOpen} 
            onOpenChange={setIsModalOpen}
            offering={selectedOffering}
        />
      )}
    </div>
  );
}

// --- Components ---

function StatusBadge({ status }: { status: string }) {
  if (status === "ACTIVE") {
    return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 gap-1"><CheckCircle2 className="h-3 w-3" /> Active</Badge>;
  }
  return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 gap-1"><Clock className="h-3 w-3" /> Planned</Badge>;
}

// --- The Form Modal ---
function SchedulerDialog({ open, onOpenChange, offering }: { open: boolean, onOpenChange: (o: boolean) => void, offering: CourseOfferingResponse }) {
    
    // Setup Form
    const { control, register, handleSubmit, watch } = useForm<UpdateScheduleRequest>({
        defaultValues: {
            status: offering.status,
            scheduleSlots: offering.scheduleSlots && offering.scheduleSlots.length > 0 
                ? offering.scheduleSlots 
                : [{ day: "", periods: "", room: "" }]
        }
    });

    const { fields, append, remove } = useFieldArray({ control, name: "scheduleSlots" });
    const { mutate: updateSchedule, isPending } = useUpdateSchedule(() => onOpenChange(false));

    const watchStatus = watch("status");
    const isComplete = watchStatus === "ACTIVE"; 

    const onSubmit = (data: UpdateScheduleRequest) => {
        updateSchedule({ id: offering.id, data });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[700px]">
            <DialogHeader>
            <DialogTitle>Manage Schedule</DialogTitle>
            <DialogDescription>Set time and location.</DialogDescription>
            </DialogHeader>

            <div className="bg-muted/50 p-4 rounded-md grid grid-cols-2 gap-4 text-sm mb-4">
                <div><span className="text-muted-foreground block">Course</span><span className="font-semibold">{offering.courseTitle}</span></div>
                <div><span className="text-muted-foreground block">Instructor</span><span className="font-semibold">{offering.instructorName}</span></div>
                <div><span className="text-muted-foreground block">Section</span><span className="font-semibold">{offering.sectionName}</span></div>
                <div><span className="text-muted-foreground block">Target Hours</span><span className="font-semibold">{offering.contactHours} Hrs</span></div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <h4 className="text-sm font-medium">Time Slots</h4>
                        <Button type="button" variant="ghost" size="sm" className="text-blue-600" onClick={() => append({ day: "", periods: "", room: "" })}>
                            <Plus className="mr-2 h-3 w-3" /> Add Slot
                        </Button>
                    </div>
                    
                    {fields.map((field, index) => (
                        <div key={field.id} className="grid grid-cols-10 gap-2 items-start">
                            <div className="col-span-3">
                                <Controller
                                    control={control}
                                    name={`scheduleSlots.${index}.day`}
                                    render={({ field }) => (
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <SelectTrigger><SelectValue placeholder="Day" /></SelectTrigger>
                                            <SelectContent>
                                                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                            <div className="col-span-3">
                                <Input {...register(`scheduleSlots.${index}.periods` as const)} placeholder="e.g. 1-3" />
                            </div>
                            <div className="col-span-3">
                                <Input {...register(`scheduleSlots.${index}.room` as const)} placeholder="e.g. E-201" />
                            </div>
                            <div className="col-span-1 flex justify-center">
                                <Button type="button" variant="ghost" size="icon" className="text-destructive" onClick={() => remove(index)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="border-t pt-4 flex justify-between items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Label>Set Status:</Label>
                        <Controller
                            control={control}
                            name="status"
                            render={({ field }) => (
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="PLANNED">Planned</SelectItem>
                                        <SelectItem value="ACTIVE">Active</SelectItem>
                                        <SelectItem value="COMPLETED">Completed</SelectItem>
                                    </SelectContent>
                                </Select>
                            )}
                        />
                    </div>
                    <div className="flex gap-2">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isPending}>
                            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Changes
                        </Button>
                    </div>
                </div>
            </form>
        </DialogContent>
        </Dialog>
    );
}