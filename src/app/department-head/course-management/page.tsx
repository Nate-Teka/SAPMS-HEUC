"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Loader2,
  PlusCircle,
  Search,
  BookOpen,
  GraduationCap,
import {
  Loader2,
  PlusCircle,
  BookOpen,
  GraduationCap,
  Layers,
  X,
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
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  useGetDepartmentCourses,
  useCreateCourse,
} from "@/lib/api/course/course.hooks";
import { useGetDepartmentPrograms } from "@/lib/api/program/program.hooks";
import { useCurrentUser } from "@/lib/api/auth/auth.hooks";
import {
  CreateCourseRequest,
  PrerequisiteRequest,
} from "@/lib/api/course/course.types";
import { Program } from "@/lib/api/program/program.types";

import { columns } from "./columns";
import { DataTable } from "./data-table";
import { Input } from "@/components/ui/input";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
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
  CommandList,
} from "@/components/ui/command";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";

const courseFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  courseCode: z.string().min(3, "Course code must be at least 3 characters"),
  credits: z.coerce.number().min(0.5, "Credits must be at least 0.5"),
  yearLevel: z.coerce.number().int().min(1).max(5),
  programId: z.coerce.number().int().positive("Please select a program"),
  category: z.enum(["COMMON", "SUPPORTIVE", "MAJOR"]),
  prerequisiteCourseIds: z.array(z.number()).optional(),
  description: z.string().optional(),
});

type CourseFormValues = z.infer<typeof courseFormSchema>;

export default function CourseManagementPage() {
  const { data: user, isLoading: isLoadingUser } = useCurrentUser();
  const departmentId = user?.departmentId;
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: courseData, isLoading: isLoadingCourses } =
    useGetDepartmentCourses(
      departmentId!,
      pagination.pageIndex,
      pagination.pageSize
    );

  const courses = courseData?.content || [];
  const totalPages = courseData?.totalPages || 0;
  const metrics = React.useMemo(() => {
    const total = courseData?.totalElements || courses.length;
    return {
      total: total,
      avgCredits: courses.length
        ? (
            courses.reduce((acc, c) => acc + c.credits, 0) / courses.length
          ).toFixed(1)
        : 0,
      majorCourses: courses.filter((c) => c.category === "MAJOR").length,
    };
  }, [courseData, courses]);

  if (isLoadingUser)
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-primary" />
      </div>
    );
  if (!departmentId)
    return (
      <div className="p-8 text-red-500 font-bold">
        Access Denied: No Department Assigned
      </div>
    );

  return (
    <ScrollArea className="h-[calc(100vh-64px)] w-full">
    <div className="container mx-auto space-y-8">
      <Toaster position="top-center" richColors />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Course Curriculum
          </h1>
          <p className="text-muted-foreground">
            Manage the master list of courses offered by your department.
          </p>
        </div>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="gap-2 shadow-sm">
              <PlusCircle className="h-5 w-5" />
              Add New Course
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px]">
            <DialogHeader>
              <DialogTitle>Add New Course</DialogTitle>
              <DialogDescription>
                Define a new course in the curriculum.
              </DialogDescription>
            </DialogHeader>
            <AddCourseForm
              departmentId={departmentId}
              onFormSubmit={() => setIsModalOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Separator />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Total Courses"
          value={metrics.total}
          icon={BookOpen}
          color="text-blue-600"
          bg="bg-blue-50"
        />
        <StatCard
          title="Avg. Credits"
          value={metrics.avgCredits}
          icon={Layers}
          color="text-emerald-600"
          bg="bg-emerald-50"
        />
        <StatCard
          title="Major Courses"
          value={metrics.majorCourses}
          icon={GraduationCap}
          color="text-violet-600"
          bg="bg-violet-50"
        />
      </div>

      <Card className="border-none shadow-sm bg-background">
        <CardHeader className="px-6 pt-4 pb-4">
          <div className="flex items-center justify-between p-4 bg-muted/40 rounded-lg border">
            <div className="flex flex-col gap-1">
              <span className="text-sm font-medium text-foreground">
                Course Directory
              </span>
              <span className="text-xs text-muted-foreground">
                Showing page {pagination.pageIndex + 1} of {totalPages}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-5">
          {isLoadingCourses ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin mb-4" />
              <p>Loading curriculum...</p>
            </div>
          ) : (
            <DataTable
              columns={columns}
              data={courses}
              pageCount={totalPages}
              pageIndex={pagination.pageIndex}
              pageSize={pagination.pageSize}
              onPageChange={(newPageIndex) =>
                setPagination((prev) => ({ ...prev, pageIndex: newPageIndex }))
              }
              filterColumnId="title"
              filterPlaceholder="Search by title..."
            />
          )}
        </CardContent>
      </Card>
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

interface AddCourseFormProps {
  departmentId: number;
  onFormSubmit: () => void;
}

function AddCourseForm({ departmentId, onFormSubmit }: AddCourseFormProps) {
  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema) as any,
    defaultValues: {
      title: "",
      courseCode: "",
      credits: 3,
      yearLevel: 1,
      prerequisiteCourseIds: [],
      description: "",
      category: "MAJOR",
    },
  });

  const { data: programs, isLoading: isLoadingPrograms } =
    useGetDepartmentPrograms(departmentId);
  const { data: allDeptCourses } = useGetDepartmentCourses(
    departmentId,
    0,
    100
  );
  const deptCourseList = allDeptCourses?.content || [];
  const { mutate: createCourse, isPending: isCreating } = useCreateCourse();

  function onSubmit(values: CourseFormValues) {
    const prereqData: PrerequisiteRequest[] = (
      values.prerequisiteCourseIds || []
    ).map((id) => ({
      prerequisiteCourseId: id,
      isRequired: true,
    }));

    const requestData: CreateCourseRequest = {
      ...values,
      programId: Number(values.programId),
      description: values.description || "",
      prerequisites: prereqData,
    };

    createCourse(requestData, {
      onSuccess: () => {
        onFormSubmit();
        form.reset();
      },
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Course Title *</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Data Structures" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="courseCode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Course Code *</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., CS-201" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="programId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Program *</FormLabel>
                <Select
                  onValueChange={(v) => field.onChange(Number(v))}
                  disabled={isLoadingPrograms}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select program" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {programs?.map((p: Program) => (
                      <SelectItem key={p.id} value={p.id.toString()}>
                        {p.name}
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
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category *</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="MAJOR">Major</SelectItem>
                    <SelectItem value="COMMON">Common</SelectItem>
                    <SelectItem value="SUPPORTIVE">Supportive</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4 bg-muted/30 p-3 rounded-lg border">
          <FormField
            control={form.control}
            name="credits"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Credit Hours</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.5"
                    min="0.5"
                    {...field}
                    onChange={(e) => field.onChange(e.target.valueAsNumber)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="yearLevel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Target Year Level</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1"
                    max="5"
                    {...field}
                    onChange={(e) => field.onChange(e.target.valueAsNumber)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="prerequisiteCourseIds"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Prerequisites (Optional)</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      role="combobox"
                      className={cn(
                        "justify-between",
                        !field.value?.length && "text-muted-foreground"
                      )}
                    >
                      {field.value?.length
                        ? `${field.value.length} courses selected`
                        : "Select prerequisites"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-[400px] p-0">
                  <Command>
                    <CommandInput placeholder="Search courses..." />
                    <CommandList>
                      <CommandEmpty>No courses found.</CommandEmpty>
                      <CommandGroup>
                        {deptCourseList.map((c) => {
                          const isSelected = (field.value || []).includes(c.id);
                          return (
                            <CommandItem
                              key={c.id}
                              value={c.title}
                              onSelect={() => {
                                const current = field.value || [];
                                const next = isSelected
                                  ? current.filter((id) => id !== c.id)
                                  : [...current, c.id];
                                field.onChange(next);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  isSelected ? "opacity-100" : "opacity-0"
                                )}
                              />
                              <div className="flex flex-col">
                                <span>{c.title}</span>
                                <span className="text-xs text-muted-foreground">
                                  {c.courseCode}
                                </span>
                              </div>
                            </CommandItem>
                          );
                        })}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>

              <div className="flex flex-wrap gap-2 mt-2">
                {(field.value || []).map((id) => {
                  const c = deptCourseList.find((x) => x.id === id);
                  return (
                    <div
                      key={id}
                      className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs font-medium"
                    >
                      {c ? c.courseCode : id}
                      <X
                        className="h-3 w-3 cursor-pointer hover:text-destructive"
                        onClick={() =>
                          field.onChange(field.value?.filter((x) => x !== id))
                        }
                      />
                    </div>
                  );
                })}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Course Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Brief overview of course content and objectives..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <DialogFooter>
          <Button
            type="submit"
            disabled={isCreating}
            className="w-full sm:w-auto"
          >
            {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isCreating ? "Saving..." : "Create Course"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
