"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Copy, Loader2, AlertCircle } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { useGetAllSemesters } from "@/lib/api/academic-semester/academic-semester.hooks";
import { useCopySemesterOfferings } from "@/lib/api/courseOffering/course-offering.hooks";

const formSchema = z.object({
  sourceSemesterId: z.string().min(1, "Source semester is required"),
});

interface CopySemesterDialogProps {
  targetSemesterId: number | null; 
}

export function CopySemesterDialog({ targetSemesterId }: CopySemesterDialogProps) {
  const [open, setOpen] = React.useState(false);
  
  const { data: semesters = [] } = useGetAllSemesters();
  
  const { mutate: copyOfferings, isPending } = useCopySemesterOfferings(() => {
    setOpen(false);
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      sourceSemesterId: "",
    },
  });

  const availableSourceSemesters = semesters.filter(
    (s) => s.id !== targetSemesterId
  );

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!targetSemesterId) return;

    copyOfferings({
      sourceSemesterId: Number(values.sourceSemesterId),
      targetSemesterId: targetSemesterId,
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 shadow-sm" disabled={!targetSemesterId}>
          <Copy className="h-4 w-4" />
          Copy Previous
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Copy Course Offerings</DialogTitle>
          <DialogDescription>
            Copy offerings, contact hours, and schedules from a previous semester to the current one.
          </DialogDescription>
        </DialogHeader>

        {!targetSemesterId ? (
          <div className="p-4 bg-amber-50 text-amber-800 rounded-md flex gap-2 items-center text-sm">
            <AlertCircle className="h-4 w-4" />
            Please select a target semester on the dashboard first.
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="p-3 bg-blue-50 text-blue-700 rounded-md text-sm border border-blue-100">
                <strong>Target:</strong> You are copying into the currently selected semester.
              </div>

              <FormField
                control={form.control}
                name="sourceSemesterId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Copy From (Source)</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a past semester" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableSourceSemesters.map((s) => (
                          <SelectItem key={s.id} value={s.id.toString()}>
                            {s.name} ({s.year})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isPending ? "Copying..." : "Copy Offerings"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}