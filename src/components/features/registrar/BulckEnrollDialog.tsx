"use client";

import * as React from "react";
import { Loader2, Users } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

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

import { useGetAllSemesters } from "@/lib/api/academic-semester/academic-semester.hooks";
import { useBulkEnroll } from "@/lib/api/enrollment/enrollement.hooks";

const formSchema = z.object({
  semesterId: z.coerce.number().positive("Semester is required"),
});

interface BulkEnrollDialogProps {
  sectionId: number;
  sectionName: string;
}

export function BulkEnrollDialog({ sectionId, sectionName }: BulkEnrollDialogProps) {
  const [open, setOpen] = React.useState(false);
  
  // Fetch semesters so user can choose
  const { data: semesters } = useGetAllSemesters();
  const { mutate: bulkEnroll, isPending } = useBulkEnroll(() => setOpen(false));

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: { semesterId: 0 },
  });

  // Auto-select current semester
  React.useEffect(() => {
    if (semesters) {
      const current = semesters.find(s => s.isCurrent);
      if (current) form.setValue("semesterId", current.id);
    }
  }, [semesters, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    bulkEnroll({
      sectionId: sectionId,
      semesterId: values.semesterId,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50">
          <Users className="mr-2 h-4 w-4" />
          Enroll
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Enroll Section</DialogTitle>
          <DialogDescription>
            This will enroll all students in <strong>{sectionName}</strong> into all ACTIVE courses for the selected semester.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="semesterId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Academic Semester</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value?.toString()}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select semester" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {semesters?.map((sem) => (
                        <SelectItem key={sem.id} value={sem.id.toString()}>
                          {sem.name} {sem.isCurrent && "(Current)"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Run Enrollment
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}