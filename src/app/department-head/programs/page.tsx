"use client";

import * as React from "react";
import { useGetPrograms, useCreateProgram } from "@/lib/api/program/program.hooks";
import { useGetDepartments } from "@/lib/api/department/department.hooks";

import { programColumns } from "./columns";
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

import { z, ZodType } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

// ----------------------------------------
// ZOD FORM SCHEMA
// ----------------------------------------
const ProgramSchema = z.object({
  name: z.string().min(1, "Required"),
  code: z.string().min(1, "Required"),
  departmentId: z.coerce.number().min(1, "Department required"),
  totalCreditRequired: z.coerce.number().min(1, "Credits required"),
  description: z.string().optional(),
});

type ProgramFormValues = z.infer<typeof ProgramSchema>;

// ----------------------------------------
// MAIN PAGE
// ----------------------------------------
export default function ViewProgramsPage() {
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  const { data: programData, isLoading: isLoadingPrograms } = useGetPrograms();
  const programs = programData || [];

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Program Management</h1>
          <p className="text-muted-foreground">
            View, add, and manage academic programs.
          </p>
        </div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Program
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add New Program</DialogTitle>
              <DialogDescription>
                Fill in the details to create a new program.
              </DialogDescription>
            </DialogHeader>

            <AddProgramForm onFormSubmit={() => setIsModalOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoadingPrograms ? (
        <p>Loading programs...</p>
      ) : (
        <DataTable
          columns={programColumns}
          data={programs}
          filterColumnId="name"
          filterPlaceholder="Filter by name..."
        />
      )}
    </div>
  );
}

// ----------------------------------------
// ADD PROGRAM FORM
// ----------------------------------------
interface AddProgramFormProps {
  onFormSubmit: () => void;
}

function AddProgramForm({ onFormSubmit }: AddProgramFormProps) {
  const { data: departments } = useGetDepartments();
  const { mutate: createProgram, isPending } = useCreateProgram();

  const form = useForm<ProgramFormValues>({
    resolver: zodResolver(ProgramSchema) as any,
    defaultValues: {
      name: "",
      code: "",
      departmentId: 0,
      totalCreditRequired: 1,
      description: "",
    },
  });

  function onSubmit(values: ProgramFormValues) {
    createProgram(values, {
      onSuccess: () => {
        form.reset();
        onFormSubmit();
      },
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

        {/* Department */}
        <FormField
          control={form.control}
          name="departmentId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Department *</FormLabel>
              <Select
                onValueChange={(v) => field.onChange(Number(v))}
                defaultValue={field.value ? String(field.value) : undefined}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a department" />
                  </SelectTrigger>
                </FormControl>

                <SelectContent>
                  {departments?.map((dept) => (
                    <SelectItem key={dept.id} value={String(dept.id)}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <FormMessage />
            </FormItem>
          )}
        />

        {/* Name */}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name *</FormLabel>
              <FormControl>
                <Input placeholder="eg Regular Program" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Code */}
        <FormField
          control={form.control}
          name="code"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Program Code *</FormLabel>
              <FormControl>
                <Input placeholder="e.g. BSc Computer Science" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Credits */}
        <FormField
          control={form.control}
          name="totalCreditRequired"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Total Credits Required *</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min={1}
                  value={field.value}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Optional description..." {...field} />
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

          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save Program"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
