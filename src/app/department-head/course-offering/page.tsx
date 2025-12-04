"use client";

import * as React from "react";
// --- 1. REMOVED useFieldArray, Trash2 ---
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

// --- Shadcn UI Components ---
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
import { DataTable } from "../course-management/data-table"; // Re-using data-table
import { columns } from "./columns";
import { Toaster } from "sonner";
import { Loader2, PlusCircle } from "lucide-react";

import { useCurrentUser } from "@/lib/api/auth/auth.hooks";
import { useGetAllSemesters } from "@/lib/api/academic-semester/academic-semester.hooks";
import { useGetDepartmentCourses } from "@/lib/api/course/course.hooks";
import { useGetInstructorsByDepartment } from "@/lib/api/instructor/instructor.hooks";
import { useGetSections } from "@/lib/api/section/section.hooks"; 
import {
  useGetOfferingsBySemester,
  useCreateCourseOffering,
} from "@/lib/api/courseOffering/course-offering.hooks";
import { AcademicSemester } from "@/lib/api/academic-semester/academic-semester.types";
import { Course } from "@/lib/api/course/course.types";
import { Instructor } from "@/lib/api/instructor/instructor.types";
import { SectionResponse } from "@/lib/api/section/section.types";
import { CourseOfferingRequest } from "@/lib/api/courseOffering/courseOffering.types";

const offeringFormSchema = z.object({
  academicSemesterId: z.coerce.number().positive("Semester is required"),
  courseId: z.coerce.number().positive("Course is required"),
  instructorId: z.coerce.number().positive("Instructor is required"),
  sectionId: z.coerce.number().positive("Section is required"),
  
  contactHours: z.coerce.number().min(1, "Contact hours are required"),

  yearLevels: z
    .array(z.number())
    .min(1, "At least one year level must be selected"),
  status: z.enum(["PLANNED", "ACTIVE", "COMPLETED"]),
  
});

type OfferingFormValues = z.infer<typeof offeringFormSchema>;

export default function CourseOfferingPage() {
  const { data: user, isLoading: isLoadingUser } = useCurrentUser();
  const departmentId = user?.departmentId;

  const [selectedSemesterId, setSelectedSemesterId] = React.useState<
    number | null
  >(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);

  const { data: semesters, isLoading: isLoadingSemesters } =
    useGetAllSemesters();
  const { data: offerings, isLoading: isLoadingOfferings } =
    useGetOfferingsBySemester(selectedSemesterId!);

  React.useEffect(() => {
    if (semesters) {
      const currentSemester = semesters.find((s) => s.isCurrent);
      if (currentSemester) {
        setSelectedSemesterId(currentSemester.id);
      } else if (semesters.length > 0) {
        setSelectedSemesterId(semesters[0].id);
      }
    }
  }, [semesters]);

  // Loading/Error Guards
  if (isLoadingUser) {
    return (
      <div className="container mx-auto py-10 flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!departmentId) {
    return (
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold tracking-tight text-red-600">
          Access Denied
        </h1>
        <p className="text-muted-foreground">
          Your user account is not associated with a department.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <Toaster position="top-center" richColors />
      {/* --- Page Header --- */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl tracking-tight">
            Course Offering Scheduler
          </h1>
          <p className="text-muted-foreground">
            Schedule courses for an academic semester.
          </p>
        </div>
        <CreateOfferingDialog
          departmentId={departmentId}
          selectedSemesterId={selectedSemesterId}
          isOpen={isCreateModalOpen}
          onOpenChange={setIsCreateModalOpen}
        />
      </div>

      {/* --- Main Content --- */}
      <div className="space-y-4">
        {/* --- Semester Selector --- */}
        <div className="max-w-xs">
          <Select
            value={selectedSemesterId?.toString()}
            onValueChange={(val) => setSelectedSemesterId(Number(val))}
            disabled={isLoadingSemesters}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a semester..." />
            </SelectTrigger>
            <SelectContent>
              {isLoadingSemesters ? (
                <SelectItem value="loading" disabled>
                  Loading semesters...
                </SelectItem>
              ) : (
                semesters?.map((sem: AcademicSemester) => (
                  <SelectItem key={sem.id} value={sem.id.toString()}>
                    {sem.name}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        {/* --- Offerings Table --- */}
        {isLoadingOfferings ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="h-6 w-6 animate-spin" />
            <p className="ml-2">Loading offerings...</p>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={offerings || []}
            filterColumnId="courseTitle" // <-- FIX: Match new accessorKey
            filterPlaceholder="Filter by course title..."
          />
        )}
      </div>
    </div>
  );
}

/* ---------------------------
  Create Offering Dialog Component
---------------------------- */
interface CreateOfferingDialogProps {
  departmentId: number;
  selectedSemesterId: number | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

function CreateOfferingDialog({
  departmentId,
  selectedSemesterId,
  isOpen,
  onOpenChange,
}: CreateOfferingDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Schedule New Offering
        </Button>
      </DialogTrigger>
      {/* --- WIDENED THE DIALOG A BIT --- */}
      <DialogContent className="sm:max-w-6xl">
        <DialogHeader>
          <DialogTitle>Schedule New Course Offering</DialogTitle>
          <DialogDescription>
            Fill in the details to schedule a course for the selected semester.
          </DialogDescription>
        </DialogHeader>
        {selectedSemesterId ? (
          <CreateOfferingForm
            departmentId={departmentId}
            semesterId={selectedSemesterId}
            onSuccess={() => onOpenChange(false)}
          />
        ) : (
          <p className="text-red-500">Please select a semester first.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* ---------------------------
  Create Offering Form Component
---------------------------- */
interface CreateOfferingFormProps {
  departmentId: number;
  semesterId: number;
  onSuccess: () => void;
}

const allYearLevels = [1, 2, 3, 4, 5];
// const allDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]; // Not needed

function CreateOfferingForm({
  departmentId,
  semesterId,
  onSuccess,
}: CreateOfferingFormProps) {
  const form = useForm<OfferingFormValues>({
    resolver: zodResolver(offeringFormSchema) as any,
    defaultValues: {
      academicSemesterId: semesterId,
      courseId: undefined,
      instructorId: undefined,
      sectionId: undefined,
      contactHours: undefined, // <-- 8. ADDED
      yearLevels: [],
      status: "PLANNED",
      // --- 9. REMOVED scheduleSlots default ---
    },
  });

  // --- 10. REMOVED useFieldArray ---

  // --- Data for Dropdowns ---
  const { data: deptCourses, isLoading: isLoadingCourses } =
    useGetDepartmentCourses(departmentId);
  const { data: deptInstructors, isLoading: isLoadingInstructors } =
    useGetInstructorsByDepartment(departmentId);
  const { data: allSections, isLoading: isLoadingSections } =
    useGetSections();

  // --- Create Mutation ---
  const { mutate: createOffering, isPending: isCreating } =
    useCreateCourseOffering(onSuccess);

  // --- Dependent Dropdown Logic ---
  const watchedCourseId = form.watch("courseId");
  
  const selectedCourse = deptCourses?.content.find(
    (c) => c.id === watchedCourseId
  );
  const filteredSections = React.useMemo(() => {
    if (!selectedCourse) return [];
    return allSections?.filter(
      (s: SectionResponse) => s.programId === selectedCourse.programId
    );
  }, [selectedCourse, allSections]);

  // --- 11. THIS IS THE MAIN FIX for your error ---
  function onSubmit(values: OfferingFormValues) {
    const requestData: CourseOfferingRequest = {
      ...values,
      academicSemesterId: Number(values.academicSemesterId),
      courseId: Number(values.courseId),
      instructorId: Number(values.instructorId),
      sectionId: Number(values.sectionId),
      contactHours: Number(values.contactHours), // <-- FIX: Add missing field
      scheduleSlots: [], // <-- FIX: Send empty array
    };
    createOffering(requestData);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* --- First Row: Course, Instructor, Section --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="courseId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Course *</FormLabel>
                <Select
                  onValueChange={(v) => field.onChange(Number(v))}
                  value={field.value?.toString()}
                  disabled={isLoadingCourses}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a course" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {deptCourses?.content.map((c: Course) => (
                      <SelectItem key={c.id} value={c.id.toString()}>
                        {c.title} ({c.courseCode})
                      </SelectItem>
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
                <FormLabel>Instructor *</FormLabel>
                <Select
                  onValueChange={(v) => field.onChange(Number(v))}
                  value={field.value?.toString()}
                  disabled={isLoadingInstructors}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select an instructor" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {deptInstructors?.map((i: Instructor) => (
                      <SelectItem key={i.id} value={i.id.toString()}>
                        {i.firstName} {i.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="sectionId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Section *</FormLabel>
                <Select
                  onValueChange={(v) => field.onChange(Number(v))}
                  value={field.value?.toString()}
                  disabled={isLoadingSections || !watchedCourseId}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a section" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {filteredSections?.map((s: SectionResponse) => (
                      <SelectItem key={s.id} value={s.id.toString()}>
                        {s.name} (Year {s.yearLevel})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* --- Second Row: Year Levels, Contact Hours, Status --- */}
        <div className="grid grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="yearLevels"
            render={() => (
              <FormItem>
                <FormLabel>For Year Levels *</FormLabel>
                <div className="flex items-center space-x-4 pt-2">
                  {allYearLevels.map((year) => (
                    <FormField
                      key={year}
                      control={form.control}
                      name="yearLevels"
                      render={({ field }) => (
                        <FormItem
                          key={year}
                          className="flex items-center space-x-2"
                        >
                          <FormControl>
                            <Checkbox
                              checked={field.value?.includes(year)}
                              onCheckedChange={(checked) => {
                                return checked
                                  ? field.onChange([...field.value, year])
                                  : field.onChange(
                                      field.value?.filter((v) => v !== year)
                                    );
                              }}
                            />
                          </FormControl>
                          <FormLabel className="font-normal">{year}</FormLabel>
                        </FormItem>
                      )}
                    />
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* --- 12. ADDED ContactHours field --- */}
          <FormField
            control={form.control}
            name="contactHours"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contact Hours *</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min="1" 
                    placeholder="e.g. 7"
                    {...field} 
                    onChange={e => field.onChange(e.target.valueAsNumber)} 
                  />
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
                <FormLabel>Status *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Set status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="PLANNED">Planned</SelectItem>
                    {/* <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem> */}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* --- 13. REMOVED "Schedule Slots" Section --- */}

        {/* --- Footer --- */}
        <DialogFooter className="pt-4">
          <DialogClose asChild>
            <Button type="button" variant="ghost">
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" disabled={isCreating}>
            {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isCreating ? "Saving..." : "Save Offering"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}