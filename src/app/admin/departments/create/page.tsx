"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCreateDepartment, useGetDepartments } from "@/lib/api/department/department.hooks";
import { DataTable } from "@/components/dept-table";
import { departmentColumns } from "../columns";

const schema = z.object({
  name: z.string().min(3, "Department name must be at least 3 characters"),
});

type FormValues = z.infer<typeof schema>;

export default function CreateDepartmentPage() {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "" },
  });

  const { mutate: createDepartment, isPending } = useCreateDepartment();
  const { data: departments = [], isLoading } = useGetDepartments();

  function onSubmit(values: FormValues) {
    createDepartment(values, {
      onSuccess: () => form.reset(),
    });
  }

  return (
    <div className="container mx-auto py-10">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Department Management</h1>
        <p className="text-muted-foreground">
          Create and manage academic departments within the institution.
        </p>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Form Section */}
        <div className="md:col-span-2 p-6 rounded-xl shadow-sm">
          <h2 className="text-xl font-semibold mb-2">Create New Department</h2>
          <p className="text-muted-foreground mb-6">
            Add a new academic department to the system.
          </p>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Department Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Computer Science"
                        {...field}
                        autoFocus
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end">
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Creating..." : "Create Department"}
                </Button>
              </div>
            </form>
          </Form>

          {/* Table Section */}
          <div className="mt-12">
            <h2 className="text-xl font-semibold mb-4">Existing Departments</h2>
            {isLoading ? (
              <p className="text-muted-foreground">Loading departments...</p>
            ) : (
              <DataTable
                columns={departmentColumns}
                data={departments}
                filterColumnId="name"
                filterPlaceholder="Search departments..."
              />
            )}
          </div>
        </div>

        {/* Sidebar Section */}
        <div className="bg-muted p-5 rounded-xl space-y-4">
          <h3 className="text-lg font-semibold">What is a Department?</h3>
          <p className="text-sm text-muted-foreground">
            Departments represent academic units such as Computer Science, Accounting, or Engineering.
            Each department can have its own head, programs, and courses.
          </p>

          <div className="border-t pt-4 space-y-2">
            <h4 className="text-sm font-medium">Tips for Naming</h4>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              <li>Use full names (e.g., “Accounting and Finance”)</li>
              <li>Avoid abbreviations unless standardized</li>
              <li>Each name must be unique</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}