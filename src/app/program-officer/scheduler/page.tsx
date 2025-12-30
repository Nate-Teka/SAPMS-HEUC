"use client";

import * as React from "react";
import { useForm, useFieldArray, Controller, useWatch } from "react-hook-form";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Trash2,
  Filter,
  Loader2,
  CalendarDays,
  BookOpen,
  LayoutDashboard,
  Percent,
  Building2,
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
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Toaster } from "sonner";
import { Progress } from "@/components/ui/progress";

// --- API Imports ---
// IMPORTANT: Ensure your imports point to the correct file paths
import { useGetCurrentSemester } from "@/lib/api/academic-semester/academic-semester.hooks"; 
import { useGetDepartments } from "@/lib/api/department/department.hooks";
import {
  useGetOfferingsBySemester,
  useUpdateSchedule,
} from "@/lib/api/courseOffering/course-offering.hooks";
import { useGetAvailableRooms } from "@/lib/api/room/room.hooks";
import {
  CourseOfferingResponse,
  UpdateScheduleRequest,
} from "@/lib/api/courseOffering/courseOffering.types";

export default function ProgramOfficerScheduler() {

  const [selectedSemesterId, setSelectedSemesterId] = React.useState<number | null>(null);
  const [yearFilter, setYearFilter] = React.useState<string>("ALL");
  const [departmentFilter, setDepartmentFilter] = React.useState<string>("ALL");
  const [searchTerm, setSearchTerm] = React.useState("");
  const [selectedOffering, setSelectedOffering] = React.useState<CourseOfferingResponse | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  const { 
    data: semesters = [], 
    currentSemesterId, 
    isLoading: isLoadingSemesters 
  } = useGetCurrentSemester();

  const { data: departments, isLoading: isLoadingDepartments } = useGetDepartments();

  const { data: offerings = [], isLoading: isLoadingOfferings } = useGetOfferingsBySemester(selectedSemesterId!);

  React.useEffect(() => {
    if (!selectedSemesterId && semesters.length > 0) {
      if (currentSemesterId) {
        setSelectedSemesterId(currentSemesterId);
      } else {
       
        setSelectedSemesterId(semesters[0].id);
      }
    }
  }, [semesters, currentSemesterId, selectedSemesterId]);

  const metrics = React.useMemo(() => {
    const total = offerings.length;
    const active = offerings.filter((o) => o.status === "ACTIVE").length;
    const planned = offerings.filter((o) => o.status === "PLANNED").length;
    const completionRate = total > 0 ? Math.round((active / total) * 100) : 0;

    return { total, active, planned, completionRate };
  }, [offerings]);

  const filteredOfferings = React.useMemo(() => {
    if (!offerings) return [];

    return offerings.filter((o) => {
      const matchesSearch =
        o.courseTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.courseCode.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesYear =
        yearFilter === "ALL"
          ? true
          : o.sectionYearLevel.toString() === yearFilter;

      const matchesDept =
        departmentFilter === "ALL"
          ? true
          : o.departmentName === departmentFilter;

      return matchesSearch && matchesYear && matchesDept;
    });
  }, [offerings, searchTerm, yearFilter, departmentFilter]);

  return (
    <div className="flex flex-col p-6 space-y-6 animate-in fade-in duration-500">
      <Toaster position="top-center" richColors />
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Schedule Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Assign rooms and time slots to course sections for the semester.
          </p>
        </div>

        <div className="w-[200px]">
          <Select
            value={selectedSemesterId?.toString()}
            onValueChange={(v) => setSelectedSemesterId(Number(v))}
            disabled={isLoadingSemesters}
          >
            <SelectTrigger className="h-9 bg-background border-muted-foreground/20 shadow-sm">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
                <SelectValue placeholder="Select Semester" />
              </div>
            </SelectTrigger>
            <SelectContent>
              {semesters?.map((s) => (
                <SelectItem key={s.id} value={s.id.toString()}>
                  {s.name}{" "}
                  {s.isCurrent && (
                    <span className="ml-2 text-xs text-muted-foreground">
                      (Current)
                    </span>
                  )}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* --- Stat Cards --- */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Courses"
          value={metrics.total}
          description="Total sections offered"
          icon={BookOpen}
          className="bg-blue-50/50 dark:bg-blue-950/20 border-blue-100 dark:border-blue-900"
          iconClass="text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/50"
        />
        <StatCard
          title="Scheduled"
          value={metrics.active}
          description="Time & Room Assigned"
          icon={CheckCircle2}
          className="bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900"
          iconClass="text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/50"
        />
        <StatCard
          title="Pending"
          value={metrics.planned}
          description="Needs Attention"
          icon={Clock}
          className="bg-amber-50/50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900"
          iconClass="text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/50"
        />
        <Card className="border shadow-sm bg-background dark:bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completion Rate
            </CardTitle>
            <div className="h-8 w-8 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center">
              <Percent className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.completionRate}%</div>
            <Progress
              value={metrics.completionRate}
              className="h-2 mt-2 bg-purple-100 dark:bg-purple-900/30"
            />
            <p className="text-xs text-muted-foreground mt-2">
              Overall scheduling progress
            </p>
          </CardContent>
        </Card>
      </div>

      <Separator />

      {/* --- Main Table Card --- */}
      <Card className="border shadow-sm bg-background">
        <CardHeader className="pb-3 border-b bg-muted/5">
          <div className="flex flex-col xl:flex-row xl:items-center gap-4 mt-3">
            <div>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                Active Offerings
              </CardTitle>
            </div>

            <div className="flex flex-col sm:flex-row items-end xl:items-center gap-2 w-full xl:w-auto xl:ml-auto">
              {/* Department Filter */}
              <div className="w-full sm:w-[200px]">
                <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                  <SelectTrigger className="h-8 bg-background border-dashed shadow-sm">
                    <div className="flex items-center gap-2 truncate">
                      <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                      <SelectValue placeholder="Department" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="">
                    <SelectItem value="ALL">All Departments</SelectItem>
                    {departments?.map((dept: any) => (
                      <SelectItem key={dept.id} value={dept.name}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Year Filter */}
              <div className="w-full sm:w-32">
                <Select value={yearFilter} onValueChange={setYearFilter}>
                  <SelectTrigger className="h-8 bg-background border-dashed shadow-sm">
                    <div className="flex items-center gap-2">
                      <Filter className="h-3.5 w-3.5 text-muted-foreground" />
                      <SelectValue placeholder="Year" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Years</SelectItem>
                    <SelectItem value="1">Year 1</SelectItem>
                    <SelectItem value="2">Year 2</SelectItem>
                    <SelectItem value="3">Year 3</SelectItem>
                    <SelectItem value="4">Year 4</SelectItem>
                    <SelectItem value="5">Year 5</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Search */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search courses..."
                  className="pl-8 h-8 bg-background shadow-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {isLoadingOfferings ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin mb-2" />
              <p className="text-sm">Loading course data...</p>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-muted/5">
                <TableRow>
                  <TableHead className="w-[280px] pl-6">Course Details</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Section</TableHead>
                  <TableHead className="min-w-[180px]">Current Schedule</TableHead>
                  <TableHead>Instructor</TableHead>
                  <TableHead>Contact Hrs</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right pr-6">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOfferings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12 text-muted-foreground text-sm">
                      No offerings found matching your filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOfferings.map((offering) => (
                    <TableRow key={offering.id} className="hover:bg-muted/5 transition-colors">
                      <TableCell className="pl-6">
                        <div className="flex flex-col">
                          <span className="font-medium text-sm text-foreground">
                            {offering.courseTitle}
                          </span>
                          <span className="text-[11px] text-muted-foreground font-mono">
                            {offering.courseCode}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                          <Building2 className="h-3 w-3 opacity-50" />
                          {offering.departmentName || "N/A"}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-2">
                            <Badge variant="outline" className="font-mono text-[10px] font-normal tracking-wide">
                                {offering.sectionName}
                            </Badge>
                            <Badge variant="secondary" className="text-[10px] px-1.5 h-5 bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-100">
                                Y{offering.sectionYearLevel}
                            </Badge>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col gap-1">
                            {offering.scheduleSlots && offering.scheduleSlots.length > 0 ? (
                                offering.scheduleSlots.map((slot, idx) => (
                                    <div key={idx} className="flex items-center gap-1.5 text-[10px] text-muted-foreground bg-muted/40 px-2 py-1 rounded border border-transparent hover:border-border transition-colors w-fit whitespace-nowrap">
                                        <span className="font-semibold text-foreground">{slot.day}</span>
                                        <span>{slot.periods}</span>
                                        <span className="text-muted-foreground/30">|</span>
                                        <span className="font-mono text-blue-600 dark:text-blue-400">{slot.room}</span>
                                    </div>
                                ))
                            ) : (
                                <span className="text-[11px] text-muted-foreground italic opacity-70">- Not Scheduled -</span>
                            )}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="text-xs font-medium text-foreground/80">
                          {offering.instructorName || (
                            <span className="text-muted-foreground italic">Unassigned</span>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="text-xs">
                          <span className="font-semibold">{offering.contactHours}</span>
                          <span className="text-muted-foreground ml-1">hrs</span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <StatusBadge status={offering.status} />
                      </TableCell>

                      <TableCell className="text-right pr-6">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 lg:w-auto lg:px-3 lg:gap-2 hover:bg-blue-50 hover:text-blue-600"
                          onClick={() => {
                            setSelectedOffering(offering);
                            setIsModalOpen(true);
                          }}
                        >
                          <CalendarClock className="h-4 w-4" />
                          <span className="hidden lg:inline text-xs">Manage</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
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

// ----------------------------------------------------------------------
// SUB-COMPONENTS (StatCard, StatusBadge, SchedulerDialog, SmartScheduleRow)
// ----------------------------------------------------------------------

function StatCard({ title, value, description, icon: Icon, className, iconClass }: any) {
  return (
    <Card className={`border shadow-sm ${className}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={`h-8 w-8 rounded-full flex items-center justify-center ${iconClass}`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "ACTIVE") {
    return (
      <Badge variant="outline" className="h-5 text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200 gap-1 px-1.5 shadow-none">
        <CheckCircle2 className="h-3 w-3" /> Active
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="h-5 text-[10px] bg-amber-50 text-amber-700 border-amber-200 gap-1 px-1.5 shadow-none">
      <Clock className="h-3 w-3" /> Planned
    </Badge>
  );
}

// --- MAIN DIALOG COMPONENT ---
function SchedulerDialog({ open, onOpenChange, offering }: { open: boolean, onOpenChange: (o: boolean) => void, offering: CourseOfferingResponse }) {
  const { control, handleSubmit, reset } = useForm<UpdateScheduleRequest>({
    defaultValues: {
      status: offering.status,
      scheduleSlots: offering.scheduleSlots && offering.scheduleSlots.length > 0 
        ? offering.scheduleSlots 
        : [{ day: "", periods: "", room: "" }]
    }
  });

  React.useEffect(() => {
    if (open) {
      reset({
        status: offering.status,
        scheduleSlots: offering.scheduleSlots && offering.scheduleSlots.length > 0 
          ? offering.scheduleSlots 
          : [{ day: "", periods: "", room: "" }]
      });
    }
  }, [offering, open, reset]);

  const { fields, append, remove } = useFieldArray({ control, name: "scheduleSlots" });
  const { mutate: updateSchedule, isPending } = useUpdateSchedule(() => onOpenChange(false));

  const onSubmit = (data: UpdateScheduleRequest) => {
    updateSchedule({ id: offering.id, data });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[750px] overflow-visible">
        <DialogHeader className="bg-muted/20 -mx-6 -mt-6 p-6 border-b">
          <DialogTitle className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Manage Schedule
          </DialogTitle>
          <DialogDescription>
            Configure weekly schedule slots. Rooms are filtered by availability.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <div className="bg-blue-50/50 dark:bg-blue-900/10 p-4 rounded-lg border border-blue-100 dark:border-blue-800 grid grid-cols-2 gap-4 text-sm mb-6">
            <div>
              <span className="text-muted-foreground text-[10px] uppercase tracking-wider font-semibold">Course</span>
              <div className="font-semibold text-foreground mt-0.5">{offering.courseTitle}</div>
            </div>
            <div>
              <span className="text-muted-foreground text-[10px] uppercase tracking-wider font-semibold">Instructor</span>
              <div className="font-semibold text-foreground mt-0.5">{offering.instructorName}</div>
            </div>
            <div>
              <span className="text-muted-foreground text-[10px] uppercase tracking-wider font-semibold">Section & Year</span>
              <div className="font-semibold text-foreground mt-0.5 flex items-center gap-2">
                {offering.sectionName}
                <Badge variant="secondary" className="text-[10px] px-1.5 h-5 bg-white dark:bg-blue-950/50 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300">
                  Year {offering.sectionYearLevel}
                </Badge>
              </div>
            </div>
            <div>
              <span className="text-muted-foreground text-[10px] uppercase tracking-wider font-semibold">Target Hours</span>
              <div className="font-semibold text-foreground mt-0.5">{offering.contactHours} Hours / Week</div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  Time Slots
                </h4>
                <Button type="button" variant="ghost" size="sm" className="h-8 text-xs text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20" onClick={() => append({ day: "", periods: "", room: "" })}>
                  <Plus className="mr-1.5 h-3 w-3" /> Add Slot
                </Button>
              </div>
              
              <div className="space-y-2">
                {/* --- RENDER SMART ROWS HERE --- */}
                {fields.map((field, index) => (
                  <SmartScheduleRow 
                    key={field.id} 
                    index={index} 
                    control={control} 
                    remove={remove} 
                    semesterId={offering.semesterId} 
                  />
                ))}
                {fields.length === 0 && (
                  <div className="text-center py-6 border-2 border-dashed rounded-lg text-sm text-muted-foreground">
                    No schedule slots assigned yet. Click "Add Slot" to begin.
                  </div>
                )}
              </div>
            </div>

            <Separator />

            <div className="flex justify-between items-center gap-4">
              <div className="flex items-center gap-3">
                <Label className="text-sm font-medium">Status:</Label>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger className="w-[140px] h-9"><SelectValue /></SelectTrigger>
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
                <Button type="submit" disabled={isPending} className="min-w-[100px]">
                  {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save"}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// --- SMART ROW COMPONENT (Handles Availability Logic) ---
function SmartScheduleRow({ index, control, remove, semesterId }: any) {
  // We watch the values of THIS specific row to trigger the API
  const watchedDay = useWatch({ control, name: `scheduleSlots.${index}.day` });
  const watchedPeriods = useWatch({ control, name: `scheduleSlots.${index}.periods` });

  // Fetch available rooms based on what the user typed
  const { data: availableRooms, isLoading: loadingRooms } = useGetAvailableRooms(
      semesterId, 
      watchedDay, 
      watchedPeriods, 
      !!watchedDay && !!watchedPeriods && watchedPeriods.length >= 1
  );

  return (
      <div className="grid grid-cols-12 gap-3 items-start animate-in slide-in-from-left-2 duration-300">
          {/* Day Selector */}
          <div className="col-span-3">
              <Controller
                  control={control}
                  name={`scheduleSlots.${index}.day`}
                  render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger className="h-9"><SelectValue placeholder="Day" /></SelectTrigger>
                          <SelectContent>
                              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                          </SelectContent>
                      </Select>
                  )}
              />
          </div>

          {/* Period Input */}
          <div className="col-span-3">
              <Controller
                  control={control}
                  name={`scheduleSlots.${index}.periods`}
                  render={({ field }) => (
                      <Input {...field} className="h-9 font-mono text-sm" placeholder="e.g. 1-3" />
                  )}
              />
          </div>

          {/* Smart Room Selector */}
          <div className="col-span-5">
              <Controller
                  control={control}
                  name={`scheduleSlots.${index}.room`}
                  render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger className="h-9 font-mono text-sm">
                              <SelectValue placeholder={
                                  !watchedDay ? "Select Day First" : 
                                  !watchedPeriods ? "Enter Period First" : 
                                  "Select Room"
                              } />
                          </SelectTrigger>
                          <SelectContent>
                              {loadingRooms ? (
                                  <div className="p-2 text-xs text-muted-foreground flex items-center justify-center gap-2">
                                      <Loader2 className="h-3 w-3 animate-spin" /> Checking availability...
                                  </div>
                              ) : availableRooms?.length === 0 && watchedDay && watchedPeriods ? (
                                  <div className="p-2 text-xs text-destructive text-center">
                                      No rooms available at this time!
                                  </div>
                              ) : (
                                  availableRooms?.map((room: any) => (
                                      <SelectItem key={room.id} value={room.name}>
                                          <span className="font-semibold">{room.name}</span> 
                                          <span className="text-muted-foreground ml-2 text-xs">({room.type})</span>
                                      </SelectItem>
                                  ))
                              )}
                          </SelectContent>
                      </Select>
                  )}
              />
          </div>

          {/* Delete Button */}
          <div className="col-span-1 flex justify-center pt-1">
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full" onClick={() => remove(index)}>
                  <Trash2 className="h-4 w-4" />
              </Button>
          </div>
      </div>
  );
}