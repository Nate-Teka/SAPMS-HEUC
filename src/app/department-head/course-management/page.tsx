"use client";

import * as React from "react";
// --- IMPORT PATHS FIXED ---
import {
  useGetDepartmentCourses,
  useGetDepartmentPrograms,
  useCreateCourse,
} from "@/lib/api/department/department.hooks";
import { Course, CreateCourseRequest, Program } from "@/lib/api/department/department.types"; 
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
  DialogClose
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

const courseFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  courseCode: z.string().min(3, "Course code must be at least 3 characters"),
  credits: z.coerce.number().min(0.5, "Credits must be at least 0.5"),
  yearLevel: z.coerce.number().int().min(1, "Year must be at least 1").max(5),
  programId: z.coerce.number().int().positive("Please select a program"),
  prerequisite: z.string().optional(),
  description: z.string().optional(),
});

type CourseFormValues = z.infer<typeof courseFormSchema>;

export default function ViewCoursesPage() {
  // Hardcoded departmentId for now
  const departmentId = 1;

  const [isModalOpen, setIsModalOpen] = React.useState(false);

  // --- Data Fetching ---
  const { data: courseData, isLoading: isLoadingCourses } =
    useGetDepartmentCourses(departmentId);

  const courses = courseData?.content || [];

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Course Management</h1>
          <p className="text-muted-foreground">
            View, add, and manage courses for your department.
          </p>
        </div>
        
        {/* "Add Course" Button/Modal Trigger --- */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add New Course
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add New Course</DialogTitle>
              <DialogDescription>
                Fill in the details for the new course.
              </DialogDescription>
            </DialogHeader>
            
            <AddCourseForm 
              departmentId={departmentId} 
              onFormSubmit={() => setIsModalOpen(false)} 
            />
            
          </DialogContent>
        </Dialog>
        {/* --- End of Modal --- */}
        
      </div>

      {isLoadingCourses ? (
        <p>Loading courses...</p>
      ) : (
        <DataTable
          columns={columns}
          data={courses}
          filterColumnId="title"
          filterPlaceholder="Filter by title..."
        />
      )}
    </div>
  );
}

// --- "Add Course" Form Component ---
interface AddCourseFormProps {
  departmentId: number;
  onFormSubmit: () => void; // Function to close the modal
}

function AddCourseForm({ departmentId, onFormSubmit }: AddCourseFormProps) {
  
  // --- Form Setup ---
  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema) as any,
    defaultValues: {
      title: "",
      courseCode: "",
      credits: 1,
      yearLevel: 1,
      prerequisite: "",
      description: "",
      programId: undefined,
    },
  });
  
  const { data: programs, isLoading: isLoadingPrograms } =
    useGetDepartmentPrograms(departmentId);
    
  const { mutate: createCourse, isPending: isCreating } = useCreateCourse();

  function onSubmit(values: CourseFormValues) {
    const requestData: CreateCourseRequest = {
      ...values,
      prerequisite: values.prerequisite || "", 
      description: values.description || "",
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
        <FormField
          control={form.control}
          name="programId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Program *</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={String(field.value)} disabled={isLoadingPrograms}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a program" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="1">Regular Program</SelectItem>
                  <SelectItem value="2">Extension Program</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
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

        <div className="flex gap-4">
          <FormField
            control={form.control}
            name="credits"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Credits *</FormLabel>
                <FormControl>
                  <Input type="number" step="0.5" min="0.5" {...field} />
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
                  <Input type="number" min="1" max="5" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="prerequisite"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Prerequisites</FormLabel>
              <FormControl>
                <Input placeholder="e.g., CS101, MATH102" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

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
            <Button type="button" variant="ghost">Cancel</Button>
          </DialogClose>
          <Button type="submit" disabled={isCreating}>
            {isCreating ? "Saving..." : "Save Course"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  )
}