"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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

import {
  useGetOfferingsByCourseAndSemester,
  useBulkUpdateCourseOffering,
} from "@/lib/api/courseOffering/course-offering.hooks";
import { useGetInstructorsByDepartment } from "@/lib/api/instructor/instructor.hooks";
import { useGetSections } from "@/lib/api/section/section.hooks";
import { useCurrentUser } from "@/lib/api/auth/auth.hooks";
import {
  CourseOfferingResponse,
  BulkCourseOfferingRequest,
} from "@/lib/api/courseOffering/courseOffering.types";

// Schema is same as bulk create
const bulkOfferingFormSchema = z.object({
  academicSemesterId: z.coerce.number(),
  courseId: z.coerce.number(),
  contactHours: z.coerce.number().min(1, "Contact hours required"),
  yearLevels: z.array(z.number()),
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

interface EditOfferingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  offering: CourseOfferingResponse; 
}

const allYearLevels = [1, 2, 3, 4, 5];

export function EditOfferingDialog({
  open,
  onOpenChange,
  offering,
}: EditOfferingDialogProps) {
  const { data: user } = useCurrentUser();
  const departmentId = user?.departmentId;
  
  const { data: existingOfferings, isLoading: isLoadingDetails } =
    useGetOfferingsByCourseAndSemester(offering.semesterId, offering.courseId);

  const { data: instructors } = useGetInstructorsByDepartment(departmentId || 0);
  const { data: allSections } = useGetSections();

  const { mutate: bulkUpdate, isPending } = useBulkUpdateCourseOffering(() =>
    onOpenChange(false)
  );

  const form = useForm<BulkOfferingFormValues>({
    resolver: zodResolver(bulkOfferingFormSchema) as any,
    defaultValues: {
      academicSemesterId: offering.semesterId,
      courseId: offering.courseId,
      contactHours: offering.contactHours,
      status: "PLANNED",
      yearLevels: [],
      assignments: [],
    },
  });

  React.useEffect(() => {
    if (existingOfferings && existingOfferings.length > 0) {
      const first = existingOfferings[0];
      
     
      const assignments = existingOfferings.map((o) => ({
        sectionId: o.sectionId,
        instructorId: o.instructorId || 0, 
      }));

      form.reset({
        academicSemesterId: first.semesterId,
        courseId: first.courseId,
        contactHours: first.contactHours,
        status: first.status as "PLANNED" | "ACTIVE",
        yearLevels: first.yearLevels || [],
        assignments: assignments,
      });
    }
  }, [existingOfferings, form]);

  const programId = allSections?.find(s => s.id === offering.sectionId)?.programId;
  
  const applicableSections = React.useMemo(() => {
    if (!programId || !allSections) return [];
    return allSections.filter((s) => s.programId === programId);
  }, [programId, allSections]);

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
    const payload: BulkCourseOfferingRequest = {
      ...values,
      assignments: values.assignments.map(a => ({
          sectionId: a.sectionId,
          instructorId: Number(a.instructorId)
      }))
    };
    bulkUpdate(payload);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Offerings: {offering.courseTitle}</DialogTitle>
        </DialogHeader>

        {isLoadingDetails ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/20 rounded-lg">
                 <FormField
                    control={form.control}
                    name="contactHours"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Hours</FormLabel>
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
                        <FormLabel>Status</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="PLANNED">PLANNED</SelectItem>
                            <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-medium">Assigned Sections</h4>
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
                            id={`edit-sec-${section.id}`}
                            checked={isSelected}
                            onCheckedChange={(checked) =>
                              handleSectionToggle(section.id, checked === true)
                            }
                          />
                          <label
                            htmlFor={`edit-sec-${section.id}`}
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
              </div>

              {currentAssignments.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-medium">Instructor Assignments</h4>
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
                                      <SelectItem value="0">TBD</SelectItem>
                                      {instructors?.map((i) => (
                                        <SelectItem
                                          key={i.id}
                                          value={i.id.toString()}
                                        >
                                          {i.firstName} {i.lastName}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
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

              <DialogFooter>
                <Button type="submit" disabled={isPending}>
                  {isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Save Changes
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}