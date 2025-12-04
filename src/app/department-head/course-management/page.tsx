"use client";

import * as React from "react";
import {
  useGetDepartmentCourses,
  useCreateCourse,
} from "@/lib/api/course/course.hooks";
import {
  Course,
  CreateCourseRequest,
  PrerequisiteRequest,
} from "@/lib/api/course/course.types";
import { Program } from "@/lib/api/program/program.types";
import { useGetDepartmentPrograms } from "@/lib/api/program/program.hooks";

import { useCurrentUser } from "@/lib/api/auth/auth.hooks";
import { Loader2, X, Check, ChevronsUpDown } from "lucide-react";
import { Toaster } from "sonner";

import { columns } from "./columns";
import { DataTable } from "./data-table";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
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
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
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
import { cn } from "@/lib/utils"; // Assuming you have this utility for classNames

/* ---------------------------
  Validation schema (unchanged)
---------------------------- */
const courseFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  courseCode: z.string().min(3, "Course code must be at least 3 characters"),
  credits: z.coerce.number().min(0.5, "Credits must be at least 0.5"),
  yearLevel: z.coerce.number().int().min(1).max(5),
  programId: z.coerce.number().int().positive("Please select a program"),
  category: z
    .enum(["COMMON", "SUPPORTIVE", "MAJOR"])
    .refine((v) => v, { message: "Please select a category" }),
  prerequisiteCourseIds: z.array(z.number()).optional(),
  description: z.string().optional(),
});

type CourseFormValues = z.infer<typeof courseFormSchema>;

/* ---------------------------
  Page Component (unchanged)
---------------------------- */
export default function ViewCoursesPage() {
  const { data: user, isLoading: isLoadingUser } = useCurrentUser();
  const departmentId = user?.departmentId;
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const { data: courseData, isLoading: isLoadingCourses } =
    useGetDepartmentCourses(departmentId!);
  const courses = courseData?.content || [];

  if (isLoadingUser) {
    return (
      <div className="container mx-auto py-10 flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-2">Loading user...</p>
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
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Course Management</h1>
          <p className="text-muted-foreground">
            View, add, and manage courses for your department.
          </p>
        </div>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add New Course
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[720px]">
            <DialogHeader>
              <DialogTitle>Add New Course</DialogTitle>
              <DialogDescription>Fill in the details for the new course.</DialogDescription>
            </DialogHeader>
            <AddCourseForm departmentId={departmentId} onFormSubmit={() => setIsModalOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoadingCourses ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="h-6 w-6 animate-spin" />
          <p className="ml-2">Loading courses...</p>
        </div>
      ) : (
        <DataTable columns={columns} data={courses} filterColumnId="title" filterPlaceholder="Filter by title..." />
      )}
    </div>
  );
}

/* ---------------------------
  AddCourseForm Component (updated for multi-select prerequisites)
---------------------------- */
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
      credits: 1,
      yearLevel: 1,
      prerequisiteCourseIds: [],
      description: "",
      programId: undefined,
      category: undefined,
    },
  });

  const { data: programs, isLoading: isLoadingPrograms } = useGetDepartmentPrograms(departmentId);

  const { data: allDeptCourses } = useGetDepartmentCourses(departmentId);
  const deptCourseList: Course[] = allDeptCourses?.content || [];

  const { mutate: createCourse, isPending: isCreating } = useCreateCourse();

  function onSubmit(values: CourseFormValues) {
    const prereqData: PrerequisiteRequest[] = (values.prerequisiteCourseIds || []).map(id => ({
      prerequisiteCourseId: id,
      isRequired: true,
    }));

    const requestData: CreateCourseRequest = {
      title: values.title,
      courseCode: values.courseCode,
      credits: values.credits,
      programId: Number(values.programId),
      yearLevel: values.yearLevel,
      category: values.category,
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
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* Program (unchanged) */}
        <FormField
          control={form.control}
          name="programId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Program *</FormLabel>
              <FormControl>
                <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value?.toString()} disabled={isLoadingPrograms}>
                  <SelectTrigger>
                    <SelectValue placeholder={isLoadingPrograms ? "Loading..." : "Select a program"} />
                  </SelectTrigger>
                  <SelectContent>
                    {programs?.map((program: Program) => (
                      <SelectItem key={program.id} value={program.id.toString()}>
                        {program.name} ({program.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Title (unchanged) */}
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Course Title *</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Introduction to AI" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Course Code (unchanged) */}
        <FormField
          control={form.control}
          name="courseCode"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Course Code *</FormLabel>
              <FormControl>
                <Input placeholder="e.g., CS461" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Category (unchanged) */}
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Course Category *</FormLabel>
              <FormControl>
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="COMMON">Common</SelectItem>
                    <SelectItem value="SUPPORTIVE">Supportive</SelectItem>
                    <SelectItem value="MAJOR">Major</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Credits & Year Level (unchanged) */}
        <div className="flex gap-4">
          <FormField
            control={form.control}
            name="credits"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Credits *</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    step="0.5" 
                    min="0.5" 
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
            name="yearLevel"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Year Level *</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min="1" 
                    max="5" 
                    {...field} 
                    onChange={e => field.onChange(e.target.valueAsNumber)} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Prerequisite multi-select (UPDATED: Use Popover + Command for proper multi-select) */}
        <FormField
          control={form.control}
          name="prerequisiteCourseIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Prerequisite Courses</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      role="combobox"
                      className={cn(
                        "w-full justify-between",
                        !field.value?.length && "text-muted-foreground"
                      )}
                    >
                      {field.value?.length
                        ? `${field.value.length} selected`
                        : "Select prerequisite courses"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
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
                                const current = field.value ?? [];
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

              {/* Badges for selected (unchanged) */}
              <div className="mt-2 flex flex-wrap gap-2">
                {(field.value || []).map((id: number) => {
                  const c = deptCourseList.find((x) => x.id === id);
                  return (
                    <span key={id} className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-sm">
                      <span className="truncate max-w-xs">{c ? `${c.title} (${c.courseCode})` : `#${id}`}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = (field.value || []).filter((x: number) => x !== id);
                          field.onChange(next);
                        }}
                        className="inline-flex items-center justify-center rounded-full p-1 hover:bg-muted/50"
                        aria-label={`Remove prerequisite ${id}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}
              </div>

              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description (unchanged) */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="A brief description of the course..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="ghost">
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" disabled={isCreating}>
            {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isCreating ? "Saving..." : "Save Course"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}