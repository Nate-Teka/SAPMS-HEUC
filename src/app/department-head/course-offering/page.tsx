"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Loader2, 
  PlusCircle, 
  BookOpen, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Search
} from "lucide-react";
import { Toaster } from "sonner";

// --- UI Components ---
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

// --- Data Table & Columns ---
import { DataTable } from "../course-management/data-table";
import { columns } from "./columns";

// --- Hooks & Types ---
import { useCurrentUser } from "@/lib/api/auth/auth.hooks";
import { useGetAllSemesters } from "@/lib/api/academic-semester/academic-semester.hooks";
import { useGetDepartmentCourses } from "@/lib/api/course/course.hooks";
import { useGetInstructorsByDepartment } from "@/lib/api/instructor/instructor.hooks";
import { useGetSections } from "@/lib/api/section/section.hooks"; 
import {
  useGetOfferingsBySemester,
  useCreateCourseOffering,
} from "@/lib/api/courseOffering/course-offering.hooks";
import { Course } from "@/lib/api/course/course.types";
import { Instructor } from "@/lib/api/instructor/instructor.types";
import { SectionResponse } from "@/lib/api/section/section.types";
import { CourseOfferingRequest } from "@/lib/api/courseOffering/courseOffering.types";

// --- Validation Schema ---
const offeringFormSchema = z.object({
  academicSemesterId: z.coerce.number().positive("Semester is required"),
  courseId: z.coerce.number().positive("Course is required"),
  instructorId: z.coerce.number().positive("Instructor is required"),
  sectionId: z.coerce.number().positive("Section is required"),
  contactHours: z.coerce.number().min(1, "Contact hours are required"),
  yearLevels: z.array(z.number()).min(1, "At least one year level must be selected"),
  status: z.enum(["PLANNED", "ACTIVE", "COMPLETED"]),
});

type OfferingFormValues = z.infer<typeof offeringFormSchema>;

export default function CourseOfferingPage() {
  const { data: user, isLoading: isLoadingUser } = useCurrentUser();
  const departmentId = user?.departmentId;

  const [selectedSemesterId, setSelectedSemesterId] = React.useState<number | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");

  // --- Data Fetching ---
  const { data: semesters, isLoading: isLoadingSemesters } = useGetAllSemesters();
  const { data: offerings = [], isLoading: isLoadingOfferings } = useGetOfferingsBySemester(selectedSemesterId!);

  // Default to current semester
  React.useEffect(() => {
    if (semesters && !selectedSemesterId) {
      const current = semesters.find((s) => s.isCurrent) || semesters[0];
      if (current) setSelectedSemesterId(current.id);
    }
  }, [semesters, selectedSemesterId]);

  // --- Real-time Metrics Calculation ---
  const metrics = React.useMemo(() => {
    return {
      total: offerings.length,
      planned: offerings.filter(o => o.status === 'PLANNED').length,
      active: offerings.filter(o => o.status === 'ACTIVE').length,
      totalHours: offerings.reduce((acc, curr) => acc + (curr.contactHours || 0), 0)
    };
  }, [offerings]);

  // Loading/Error Guards
  if (isLoadingUser) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
  if (!departmentId) return <div className="p-8 text-red-500 font-bold">Access Denied: No Department Assigned</div>;

  return (
    <div className="container mx-auto space-y-8">
      <Toaster position="top-center" richColors />
      
      {/* --- Page Header --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Offering Management</h1>
          <p className="text-muted-foreground">Plan and assign courses for the academic semester.</p>
        </div>
        <CreateOfferingDialog
            departmentId={departmentId}
            selectedSemesterId={selectedSemesterId}
            isOpen={isCreateModalOpen}
            onOpenChange={setIsCreateModalOpen}
        />
      </div>

      <Separator />

      {/* --- Metrics Overview --- */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Offerings" value={metrics.total} icon={BookOpen} color="text-blue-600" bg="bg-blue-50" />
        <StatCard title="Planned" value={metrics.planned} icon={Clock} color="text-amber-600" bg="bg-amber-50" />
        <StatCard title="Active & Scheduled" value={metrics.active} icon={CheckCircle2} color="text-green-600" bg="bg-green-50" />
        <StatCard title="Total Contact Hrs" value={metrics.totalHours} icon={AlertCircle} color="text-purple-600" bg="bg-purple-50" />
      </div>

      {/* --- Main Content Area --- */}
      <Card className="border-none shadow-sm bg-background">
        <CardHeader className="px-4 pt-0 pb-4">
            <div className="flex items-center gap-4 p-4 bg-muted/40 rounded-lg border">
                {/* Semester Selector */}
                <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold uppercase text-muted-foreground">Semester</span>
                    <Select 
                        value={selectedSemesterId?.toString()} 
                        onValueChange={(val) => setSelectedSemesterId(Number(val))}
                        disabled={isLoadingSemesters}
                    >
                        <SelectTrigger className="w-[200px] bg-background">
                            <SelectValue placeholder="Select Semester" />
                        </SelectTrigger>
                        <SelectContent>
                            {semesters?.map((sem) => (
                                <SelectItem key={sem.id} value={sem.id.toString()}>
                                    {sem.name} {sem.isCurrent && "(Current)"}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                
                <div className="h-10 w-[1px] bg-border mx-2" />

                {/* Filter Search */}
               <div className="flex flex-col space-y-2 flex-1">
                     <span className="text-xs font-semibold uppercase text-muted-foreground">Quick Filter</span>
                     <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Filter by course title..." 
                            className="pl-9 bg-background max-w-md"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)} 
                        />
                     </div>
                </div>
            </div>
        </CardHeader>
        <CardContent className="px-4">
            {isLoadingOfferings ? (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                    <Loader2 className="h-8 w-8 animate-spin mb-4" />
                    <p>Fetching department offerings...</p>
                </div>
            ) : (
                <DataTable
                    columns={columns}
                    data={offerings}
                    filterColumnId="courseTitle"
                    filterPlaceholder="Filter courses..."
                />
            )}
        </CardContent>
      </Card>
    </div>
  );
}

// --- STAT CARD COMPONENT ---
function StatCard({ title, value, icon: Icon, color, bg }: any) {
    return (
        <Card>
            <CardContent className="p-6 flex items-center gap-4">
                <div className={`p-3 rounded-full ${bg} ${color}`}>
                    <Icon className="h-6 w-6" />
                </div>
                <div>
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    <h2 className="text-2xl font-bold">{value}</h2>
                </div>
            </CardContent>
        </Card>
    )
}

// --- CREATE DIALOG ---
interface CreateOfferingDialogProps {
  departmentId: number;
  selectedSemesterId: number | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

function CreateOfferingDialog({ departmentId, selectedSemesterId, isOpen, onOpenChange }: CreateOfferingDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size="lg" className="gap-2 shadow-lg">
          <PlusCircle className="h-5 w-5" />
          Plan New Offering
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Plan Course Offering</DialogTitle>
          <DialogDescription>
            Assign an instructor and section to a course for the semester.
          </DialogDescription>
        </DialogHeader>
        {selectedSemesterId ? (
          <CreateOfferingForm
            departmentId={departmentId}
            semesterId={selectedSemesterId}
            onSuccess={() => onOpenChange(false)}
          />
        ) : (
          <div className="p-6 text-center text-amber-600 bg-amber-50 rounded-lg">
             Please select an Academic Semester from the dashboard first.
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// --- CREATE FORM ---
interface CreateOfferingFormProps {
  departmentId: number;
  semesterId: number;
  onSuccess: () => void;
}

const allYearLevels = [1, 2, 3, 4, 5];

function CreateOfferingForm({ departmentId, semesterId, onSuccess }: CreateOfferingFormProps) {
  const form = useForm<OfferingFormValues>({
    resolver: zodResolver(offeringFormSchema) as any,
    defaultValues: {
      academicSemesterId: semesterId,
      status: "PLANNED",
      yearLevels: [],
      contactHours: 4, // Default sensible value
    },
  });

  // Queries
  const { data: deptCourses, isLoading: loadingCourses } = useGetDepartmentCourses(departmentId);
  const { data: instructors, isLoading: loadingInstructors } = useGetInstructorsByDepartment(departmentId);
  const { data: sections, isLoading: loadingSections } = useGetSections();
  const { mutate: createOffering, isPending } = useCreateCourseOffering(onSuccess);

  // Filter Sections logic
  const watchedCourseId = form.watch("courseId");
  const selectedCourse = deptCourses?.content.find(c => c.id === watchedCourseId);
  
  const filteredSections = React.useMemo(() => {
    if (!selectedCourse) return [];
    return sections?.filter(s => s.programId === selectedCourse.programId) || [];
  }, [selectedCourse, sections]);

  function onSubmit(values: OfferingFormValues) {
    createOffering({
      ...values,
      academicSemesterId: Number(values.academicSemesterId),
      courseId: Number(values.courseId),
      instructorId: Number(values.instructorId),
      sectionId: Number(values.sectionId),
      contactHours: Number(values.contactHours),
      scheduleSlots: [], // Logic moved to Program Officer
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        
        {/* SECTION 1: CORE DETAILS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
                control={form.control}
                name="courseId"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Select Course</FormLabel>
                    <Select onValueChange={(v) => field.onChange(Number(v))} disabled={loadingCourses}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Choose course..." /></SelectTrigger></FormControl>
                        <SelectContent>
                            {deptCourses?.content.map((c) => (
                                <SelectItem key={c.id} value={c.id.toString()}>{c.title} ({c.courseCode})</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
                )}
            />

            <FormField
                control={form.control}
                name="instructorId"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Assign Instructor</FormLabel>
                    <Select onValueChange={(v) => field.onChange(Number(v))} disabled={loadingInstructors}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Choose instructor..." /></SelectTrigger></FormControl>
                        <SelectContent>
                            {instructors?.map((i) => (
                                <SelectItem key={i.id} value={i.id.toString()}>{i.firstName} {i.lastName}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
                )}
            />
        </div>

        {/* SECTION 2: LOGISTICS */}
        <div className="p-4 bg-muted/30 rounded-lg border grid grid-cols-1 md:grid-cols-3 gap-4">
             <FormField
                control={form.control}
                name="sectionId"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Target Section</FormLabel>
                    <Select 
                        onValueChange={(v) => field.onChange(Number(v))} 
                        disabled={loadingSections || !watchedCourseId}
                    >
                        <FormControl><SelectTrigger><SelectValue placeholder={!watchedCourseId ? "Select course first" : "Choose section..."} /></SelectTrigger></FormControl>
                        <SelectContent>
                            {filteredSections.map((s) => (
                                <SelectItem key={s.id} value={s.id.toString()}>{s.name} (Year {s.yearLevel})</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
                )}
            />
            
            <FormField
                control={form.control}
                name="contactHours"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Weekly Contact Hours</FormLabel>
                    <FormControl>
                        <Input type="number" min={1} {...field} onChange={e => field.onChange(e.target.valueAsNumber)} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />

            <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Initial Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent>
                            <SelectItem value="PLANNED">Planned</SelectItem>
                            <SelectItem value="ACTIVE">Active</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
                )}
            />
        </div>

        {/* SECTION 3: YEAR LEVELS */}
        <FormField
            control={form.control}
            name="yearLevels"
            render={() => (
            <FormItem>
                <FormLabel className="mb-2 block">Applicable Year Levels</FormLabel>
                <div className="flex flex-wrap gap-4">
                    {allYearLevels.map((year) => (
                        <FormField
                            key={year}
                            control={form.control}
                            name="yearLevels"
                            render={({ field }) => (
                            <FormItem className="flex items-center space-x-2 space-y-0">
                                <FormControl>
                                    <Checkbox
                                        checked={field.value?.includes(year)}
                                        onCheckedChange={(checked) => {
                                            return checked
                                                ? field.onChange([...field.value, year])
                                                : field.onChange(field.value?.filter((v) => v !== year));
                                        }}
                                    />
                                </FormControl>
                                <FormLabel className="font-normal cursor-pointer">Year {year}</FormLabel>
                            </FormItem>
                            )}
                        />
                    ))}
                </div>
                <FormMessage />
            </FormItem>
            )}
        />

        <DialogFooter>
            <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isPending ? "Creating..." : "Create Offering"}
            </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}