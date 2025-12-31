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
  Search,
  Lock,
  Scroll,
} from "lucide-react";
import { Toaster } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { EditOfferingDialog } from "./EditOfferingDialog";
import { DataTable } from "../course-management/data-table";
import { getColumns } from "./columns";
import { useCurrentUser } from "@/lib/api/auth/auth.hooks";
import { useGetCurrentSemester } from "@/lib/api/academic-semester/academic-semester.hooks";
import { useGetDepartmentCourses } from "@/lib/api/course/course.hooks";
import { useGetInstructorsByDepartment } from "@/lib/api/instructor/instructor.hooks";
import { useGetSections } from "@/lib/api/section/section.hooks";
import {
  useGetOfferingsBySemester,
  useCreateBulkCourseOffering,
} from "@/lib/api/courseOffering/course-offering.hooks";
import { CourseOfferingResponse } from "@/lib/api/courseOffering/courseOffering.types";
import { CopySemesterDialog } from "./CopySemesterDialog";

const bulkOfferingFormSchema = z.object({
  academicSemesterId: z.coerce.number().positive("Semester is required"),
  courseId: z.coerce.number().positive("Course is required"),
  contactHours: z.coerce.number().min(1, "Contact hours are required"),
  yearLevels: z.array(z.number()).min(1, "At least one year level required"),
  status: z.enum(["PLANNED", "ACTIVE"]),
  assignments: z
    .array(
      z.object({
        sectionId: z.number(),
        instructorId: z.coerce.number().positive("Instructor is required"),
      })
    )
    .min(1, "Select at least one section"),
});

type BulkOfferingFormValues = z.infer<typeof bulkOfferingFormSchema>;

export default function CourseOfferingPage() {
  const { data: user, isLoading: isLoadingUser } = useCurrentUser();
  const departmentId = user?.departmentId;

  const [selectedSemesterId, setSelectedSemesterId] = React.useState<
    number | null
  >(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [editingOffering, setEditingOffering] =
    React.useState<CourseOfferingResponse | null>(null);

  const {
    data: semesters = [],
    currentSemesterId,
    isLoading: isLoadingSemesters,
  } = useGetCurrentSemester();
  const { data: offerings = [], isLoading: isLoadingOfferings } =
    useGetOfferingsBySemester(selectedSemesterId!);

  const selectedSemester = semesters?.find((s) => s.id === selectedSemesterId);
  const isArchived = selectedSemester?.status === "ARCHIVED";

  React.useEffect(() => {
    if (selectedSemesterId) return;

    if (!semesters || semesters.length === 0) return;

    if (currentSemesterId) {
      console.log("Setting Default to Current Semester:", currentSemesterId);
      setSelectedSemesterId(currentSemesterId);
    } else {
      const latestId = semesters[semesters.length - 1].id;
      console.log("Setting Default to Latest Semester:", latestId);
      setSelectedSemesterId(latestId);
    }
  }, [semesters, currentSemesterId, selectedSemesterId]);

  const metrics = React.useMemo(() => {
    return {
      total: offerings.length,
      planned: offerings.filter((o) => o.status === "PLANNED").length,
      active: offerings.filter((o) => o.status === "ACTIVE").length,
      totalHours: offerings.reduce(
        (acc, curr) => acc + (curr.contactHours || 0),
        0
      ),
    };
  }, [offerings]);

  const tableColumns = React.useMemo(
    () => getColumns((offering) => setEditingOffering(offering), isArchived),
    [isArchived]
  );

  const [pageIndex, setPageIndex] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(10);
  const pageCount = React.useMemo(
    () => Math.max(1, Math.ceil(offerings.length / pageSize)),
    [offerings.length, pageSize]
  );

  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || isLoadingUser) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-primary" />
      </div>
    );
  }

  if (!departmentId) {
    return (
      <div className="p-8 text-red-500 font-bold">
        Access Denied: No Department Assigned
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-64px)] w-full">
    <div className="container mx-auto space-y-8">
      <Toaster position="top-center" richColors />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Offering Management
          </h1>
          <p className="text-muted-foreground">
            Plan and assign courses for the academic semester.
          </p>
        </div>

        <div className="flex gap-2">
            <CopySemesterDialog targetSemesterId={selectedSemesterId} />

            <CreateOfferingDialog
              departmentId={departmentId}
              selectedSemesterId={selectedSemesterId}
              isOpen={isCreateModalOpen}
              onOpenChange={setIsCreateModalOpen}
              disabled={isArchived}
            />
          </div>
      </div>

      <Separator />

      {isArchived && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-md flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
          <Lock className="h-5 w-5 text-amber-600" />
          <div>
            <p className="text-sm font-medium text-amber-800">
              Read-Only Mode Active
            </p>
            <p className="text-xs text-amber-700">
              This semester is archived. You can view course offerings but
              cannot create, edit, or delete them.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Offerings"
          value={metrics.total}
          icon={BookOpen}
          color="text-blue-600"
          bg="bg-blue-50"
        />
        <StatCard
          title="Planned"
          value={metrics.planned}
          icon={Clock}
          color="text-amber-600"
          bg="bg-amber-50"
        />
        <StatCard
          title="Active & Scheduled"
          value={metrics.active}
          icon={CheckCircle2}
          color="text-green-600"
          bg="bg-green-50"
        />
        <StatCard
          title="Total Contact Hrs"
          value={metrics.totalHours}
          icon={AlertCircle}
          color="text-purple-600"
          bg="bg-purple-50"
        />
      </div>

      <Card className="border-none shadow-sm bg-background">
        <CardHeader className="px-4 pt-0 pb-4">
          <div className="flex items-center gap-4 p-4 bg-muted/40 rounded-lg border">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase text-muted-foreground">
                Semester
              </span>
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
                      {sem.name} {sem.isCurrent && "(Current)"}{" "}
                      {sem.status === "ARCHIVED" && "🔒"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="h-10 w-px bg-border mx-2" />

            {/* Filter Search */}
            <div className="flex flex-col space-y-2 flex-1">
              <span className="text-xs font-semibold uppercase text-muted-foreground">
                Quick Filter
              </span>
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
              columns={tableColumns}
              data={offerings}
              filterColumnId="courseTitle"
              filterPlaceholder="Filter courses..."
              pageCount={pageCount}
              pageIndex={pageIndex}
              pageSize={pageSize}
              onPageChange={
                ((p: any) => {
                  if (typeof p === "number") {
                    setPageIndex(p);
                  } else {
                    if (p?.pageIndex !== undefined) setPageIndex(p.pageIndex);
                    if (p?.pageSize !== undefined) setPageSize(p.pageSize);
                  }
                }) as any
              }
            />
          )}
        </CardContent>
      </Card>

      {editingOffering && (
        <EditOfferingDialog
          open={!!editingOffering}
          onOpenChange={(open) => {
            if (!open) setEditingOffering(null);
          }}
          offering={editingOffering}
        />
      )}
    </div>
    </ScrollArea>
  );
}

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
  );
}

interface CreateOfferingDialogProps {
  departmentId: number;
  selectedSemesterId: number | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  disabled?: boolean;
}

function CreateOfferingDialog({
  departmentId,
  selectedSemesterId,
  isOpen,
  onOpenChange,
  disabled = false,
}: CreateOfferingDialogProps) {
  if (disabled) {
    return (
      <Button
        disabled
        size="lg"
        variant="outline"
        className="gap-2 opacity-60 cursor-not-allowed"
      >
        <Lock className="h-4 w-4" />
        Plan New Offering
      </Button>
    );
  }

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

interface CreateOfferingFormProps {
  departmentId: number;
  semesterId: number;
  onSuccess: () => void;
}

const allYearLevels = [1, 2, 3, 4, 5];

function CreateOfferingForm({
  departmentId,
  semesterId,
  onSuccess,
}: CreateOfferingFormProps) {
  const form = useForm<BulkOfferingFormValues>({
    resolver: zodResolver(bulkOfferingFormSchema) as any,
    defaultValues: {
      academicSemesterId: semesterId,
      status: "PLANNED",
      yearLevels: [],
      contactHours: 4,
      assignments: [],
    },
  });

  const { data: deptCourses } = useGetDepartmentCourses(departmentId);
  const { data: instructors } = useGetInstructorsByDepartment(departmentId);
  const { data: allSections } = useGetSections();
  const { mutate: createBulk, isPending } =
    useCreateBulkCourseOffering(onSuccess);

  const watchedCourseId = form.watch("courseId");
  const selectedCourse = deptCourses?.content.find(
    (c) => c.id === watchedCourseId
  );

  const applicableSections = React.useMemo(() => {
    if (!selectedCourse) return [];
    return (
      allSections?.filter((s) => s.programId === selectedCourse.programId) || []
    );
  }, [selectedCourse, allSections]);

  const handleSectionToggle = (sectionId: number, isChecked: boolean) => {
    const currentAssignments = form.getValues("assignments");
    if (isChecked) {
      form.setValue("assignments", [
        ...currentAssignments,
        { sectionId, instructorId: 0 },
      ]);
    } else {
      form.setValue(
        "assignments",
        currentAssignments.filter((a) => a.sectionId !== sectionId)
      );
    }
  };
  const currentAssignments = form.watch("assignments");

  function onSubmit(values: BulkOfferingFormValues) {
    createBulk({
      ...values,
      academicSemesterId: Number(values.academicSemesterId),
      courseId: Number(values.courseId),
      contactHours: Number(values.contactHours),
      assignments: values.assignments
        .filter((a) => a.instructorId > 0)
        .map((a) => ({
          sectionId: a.sectionId,
          instructorId: Number(a.instructorId),
        })),
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="courseId"
            render={({ field }) => {
              const selectedCourse = deptCourses?.content.find(
                (c) => c.id === field.value
              );

              return (
                <FormItem className="flex flex-col">
                  <FormLabel>Select Course</FormLabel>

                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "justify-between",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {selectedCourse
                            ? `${selectedCourse.title} (${selectedCourse.courseCode})`
                            : "Search course..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>

                    <PopoverContent className="w-[400px] p-0">
                      <Command>
                        <CommandInput placeholder="Search by title or code..." />
                        <CommandEmpty>No course found.</CommandEmpty>

                        <CommandGroup className="max-h-60 overflow-y-auto">
                          {deptCourses?.content.map((course) => (
                            <CommandItem
                              key={course.id}
                              value={`${course.title} ${course.courseCode}`}
                              onSelect={() => {
                                field.onChange(course.id);
                                form.setValue("assignments", []);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  course.id === field.value
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                              <div className="flex flex-col">
                                <span className="font-medium">
                                  {course.title}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {course.courseCode} • Year {course.yearLevel}
                                </span>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </Command>
                    </PopoverContent>
                  </Popover>

                  <FormMessage />
                </FormItem>
              );
            }}
          />

          <FormField
            control={form.control}
            name="contactHours"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Weekly Contact Hours</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={1}
                    {...field}
                    onChange={(e) => field.onChange(e.target.valueAsNumber)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-medium">Select Target Sections</h4>
          {!watchedCourseId ? (
            <div className="text-sm text-muted-foreground italic">
              Please select a course first.
            </div>
          ) : applicableSections.length === 0 ? (
            <div className="text-sm text-red-500">
              No sections found for this program.
            </div>
          ) : (
            <div className="max-h-[200px] overflow-y-auto border rounded-md p-2 bg-muted/5">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {applicableSections.map((section) => {
                  const isSelected = currentAssignments.some(
                    (a) => a.sectionId === section.id
                  );
                  return (
                    <div
                      key={section.id}
                      className={`flex items-center space-x-2 border p-3 rounded-md transition-colors ${
                        isSelected
                          ? "bg-primary/10 border-primary"
                          : "bg-background hover:bg-muted/50"
                      }`}
                    >
                      <Checkbox
                        id={`sec-${section.id}`}
                        checked={isSelected}
                        onCheckedChange={(checked) =>
                          handleSectionToggle(section.id, checked === true)
                        }
                      />
                      <label
                        htmlFor={`sec-${section.id}`}
                        className="text-sm cursor-pointer font-medium leading-none w-full"
                      >
                        {section.name}{" "}
                        <span className="text-xs text-muted-foreground block mt-0.5">
                          (Year {section.yearLevel})
                        </span>
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {form.formState.errors.assignments && (
            <p className="text-sm font-medium text-destructive">
              {form.formState.errors.assignments.message}
            </p>
          )}
        </div>

        {currentAssignments.length > 0 && (
          <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
            <h4 className="text-sm font-medium">Assign Instructors</h4>

            <div className="border rounded-md divide-y max-h-[300px] overflow-y-auto bg-background">
              {currentAssignments.map((assignment, index) => {
                const section = applicableSections.find(
                  (s) => s.id === assignment.sectionId
                );
                return (
                  <div
                    key={assignment.sectionId}
                    className="flex items-center justify-between p-3 hover:bg-muted/10"
                  >
                    <div className="font-medium text-sm">
                      {section?.name}
                      <span className="text-xs text-muted-foreground ml-2 px-2 py-0.5 bg-muted rounded-full">
                        Year {section?.yearLevel}
                      </span>
                    </div>
                    <div className="w-[250px]">
                      <FormField
                        control={form.control}
                        name={`assignments.${index}.instructorId`}
                        render={({ field }) => (
                          <FormItem className="space-y-0">
                            <Select
                              onValueChange={field.onChange}
                              value={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger className="h-9">
                                  <SelectValue placeholder="Select Instructor" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {instructors?.map((i) => (
                                  <SelectItem
                                    key={i.id}
                                    value={i.id.toString()}
                                  >
                                    {[i.firstName, i.middleName, i.lastName]
                                      .filter(Boolean)
                                      .join(" ")}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <FormField
          control={form.control}
          name="yearLevels"
          render={() => (
            <FormItem>
              <FormLabel className="mb-2 block">
                Target Year Levels (Metadata)
              </FormLabel>
              <div className="flex flex-wrap gap-4 p-3 border rounded-md bg-muted/5">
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
                                : field.onChange(
                                    field.value?.filter((v) => v !== year)
                                  );
                            }}
                          />
                        </FormControl>
                        <FormLabel className="font-normal cursor-pointer text-sm">
                          Year {year}
                        </FormLabel>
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
          <Button
            type="submit"
            disabled={isPending || currentAssignments.length === 0}
            className="w-full sm:w-auto"
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isPending
              ? "Creating Offerings..."
              : `Create ${currentAssignments.length} Offerings`}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}