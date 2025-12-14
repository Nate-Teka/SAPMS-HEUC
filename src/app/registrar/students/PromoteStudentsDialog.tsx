"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, GraduationCap, ArrowRight } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  useGetPrograms,
  usePromoteStudents,
} from "@/lib/api/student/student.hooks";

const promoteSchema = z.object({
  programId: z.string().min(1, "Program is required"),
  currentYearLevel: z.coerce.number().min(1),
  isGraduating: z.boolean().default(false),
});

type PromoteFormValues = z.infer<typeof promoteSchema>;

export function PromoteStudentsDialog() {
  const [open, setOpen] = useState(false);
  const { data: programs } = useGetPrograms();
  const { mutate: promote, isPending } = usePromoteStudents(() =>
    setOpen(false)
  );
  const form = useForm<PromoteFormValues>({
    resolver: zodResolver(promoteSchema) as any,
    defaultValues: {
      programId: "",
      currentYearLevel: 1,
      isGraduating: false,
    },
  });

  const isGraduating = form.watch("isGraduating");
  const currentYear = form.watch("currentYearLevel");

  const onSubmit = (values: PromoteFormValues) => {
    if (
      !confirm(
        `Are you sure you want to promote all Year ${values.currentYearLevel} students?`
      )
    )
      return;

    promote({
      programId: Number(values.programId),
      currentYearLevel: values.currentYearLevel,
      nextYearLevel: values.currentYearLevel + 1,
      isGraduating: values.isGraduating,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <GraduationCap className="h-4 w-4" />
          Batch Promote
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Batch Student Promotion</DialogTitle>
          <DialogDescription>
            Move all students in a specific year level to the next year.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pt-4"
          >
            <FormField
              control={form.control}
              name="programId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Program</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Program" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {programs?.map((p) => (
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

            <div className="grid grid-cols-2 gap-4 items-end">
              <FormField
                control={form.control}
                name="currentYearLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Year</FormLabel>
                    <Select
                      onValueChange={(val) => field.onChange(Number(val))}
                      value={String(field.value)}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {[1, 2, 3, 4, 5].map((y) => (
                          <SelectItem key={y} value={y.toString()}>
                            Year {y}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

              <div className="flex items-center justify-center pb-3 text-muted-foreground">
                <ArrowRight className="h-5 w-5" />
              </div>

              <div className="flex items-center h-10 border rounded-md px-3 bg-muted/50 text-sm font-medium text-muted-foreground">
                {isGraduating
                  ? "Graduated"
                  : `Year ${Number(currentYear || 0) + 1}`}
              </div>
            </div>

            <FormField
              control={form.control}
              name="isGraduating"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Graduating Class?</FormLabel>
                    <FormDescription>
                      If checked, students will be marked as GRADUATED instead
                      of moving to Year {Number(currentYear || 0) + 1}.
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit" disabled={isPending} className="w-full">
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Promote Students
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
