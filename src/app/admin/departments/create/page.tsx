"use client";

import * as React from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Search, Users, RefreshCw, Building2, UserCheck } from "lucide-react";
import { toast } from "sonner";

import {
  useCreateDepartment,
  useGetDepartments,
  useAssignDepartmentHead,
  useGetUnassignedHeads,
} from "@/lib/api/department/department.hooks";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const departmentSchema = z.object({
  name: z.string().min(2, "Department name must be at least 2 characters"),
});

type DepartmentFormValues = z.infer<typeof departmentSchema>;

export default function DepartmentCreatePage() {
  const form = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: { name: "" },
  });

  const { 
    data: departments = [], 
    isLoading: isLoadingDepartments,
    refetch: refetchDepartments 
  } = useGetDepartments();
  
  const { 
    data: unassignedHeads = [], 
    refetch: refetchHeads, 
    isLoading: isLoadingHeads 
  } = useGetUnassignedHeads();

  const createDepartment = useCreateDepartment();
  const assignDepartmentHead = useAssignDepartmentHead();

  const [selectedHeads, setSelectedHeads] = React.useState<Record<number, number | undefined>>({});
  const [searchTerm, setSearchTerm] = React.useState("");

  const filteredDepartments = departments.filter((dept) =>
    dept.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalDepartments = departments.length;
  const totalAssignedHeads = departments.filter((dept) => dept.departmentHeadName).length;

  const onSubmit = (values: DepartmentFormValues) => {
    createDepartment.mutate(values, {
      onSuccess: () => {
        form.reset();
        refetchDepartments();
        refetchHeads();
        toast.success("Success", {
          description: "Department created successfully.",
        });
      },
      onError: (error) => {
        toast.error("Error", {
          description: error.message || "Failed to create department.",
        });
      },
    });
  };

  const handleAssign = (departmentId: number) => {
    const userId = selectedHeads[departmentId];
    if (!userId) return;

    assignDepartmentHead.mutate(
      { departmentId, userId },
      {
        onSuccess: () => {
          refetchDepartments();
          refetchHeads();
          setSelectedHeads((prev) => ({ ...prev, [departmentId]: undefined }));
          toast.success("Success", {
            description: "Department head assigned successfully.",
          });
        },
        onError: (error) => {
          toast.error("Error", {
            description: error.message || "Failed to assign department head.",
          });
        },
      }
    );
  };

  const handleRefresh = () => {
    refetchDepartments();
    refetchHeads();
  };

  return (
    <main className="px-6 py-8 max-w-6xl mx-auto space-y-10">
      {/* Notion-style Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Departments</h1>
          <p className="text-muted-foreground mt-1 text-base">
            Create departments and assign department heads.
          </p>
        </div>
        <Button variant="outline" size="icon" onClick={handleRefresh}>
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      {/* Stats Cards */}
      <section className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="shadow-md">
          <CardHeader className="pb-2">
            <CardDescription>Total Departments</CardDescription>
            <CardTitle className="text-3xl font-bold">
              {isLoadingDepartments ? <Skeleton className="h-8 w-16" /> : totalDepartments}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Building2 className="h-4 w-4" />
              <span>All departments in the institution</span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader className="pb-2">
            <CardDescription>Assigned Heads</CardDescription>
            <CardTitle className="text-3xl font-bold">
              {isLoadingDepartments ? <Skeleton className="h-8 w-16" /> : totalAssignedHeads}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-muted-foreground">
              <UserCheck className="h-4 w-4" />
              <span>Departments with assigned heads</span>
            </div>
          </CardContent>
        </Card>

        {/* Optional: Unassigned Potential Heads */}
        <Card className="shadow-md">
          <CardHeader className="pb-2">
            <CardDescription>Unassigned Potential Heads</CardDescription>
            <CardTitle className="text-3xl font-bold">
              {isLoadingHeads ? <Skeleton className="h-8 w-16" /> : unassignedHeads.length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>Available users for head assignment</span>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-10 grid-cols-1">
        {/* Create Department */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Create a New Department
            </CardTitle>
            <CardDescription>
              Add a new department to your institution.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-5"
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">
                        Department Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. School of Computing"
                          className="h-11 rounded-xl"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  size="lg"
                  className="w-full h-11 rounded-xl font-medium"
                  disabled={createDepartment.isPending}
                >
                  {createDepartment.isPending ? "Creating…" : "Create Department"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Assign Heads */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Assign Department Heads
            </CardTitle>
            <CardDescription>
              Choose a head for each department.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Search Bar */}
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search departments..."
                className="h-11 rounded-xl pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Table */}
            {isLoadingDepartments ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : filteredDepartments.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No departments found.</p>
            ) : (
              <div className="rounded-xl border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Current Head</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDepartments.map((dept) => (
                      <TableRow
                        key={dept.id}
                        className="hover:bg-muted/50 transition-colors"
                      >
                        <TableCell className="font-medium">{dept.name}</TableCell>
                        <TableCell>
                          {dept.departmentHeadName ? (
                            <Badge variant="secondary">{dept.departmentHeadName}</Badge>
                          ) : (
                            <Badge variant="outline">No head assigned</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-3">
                            <Select
                              disabled={isLoadingHeads || unassignedHeads.length === 0}
                              value={selectedHeads[dept.id]?.toString() ?? ""}
                              onValueChange={(value) =>
                                setSelectedHeads((prev) => ({
                                  ...prev,
                                  [dept.id]: Number(value),
                                }))
                              }
                            >
                              <SelectTrigger
                                className={cn(
                                  "w-[220px] h-9 rounded-lg",
                                  unassignedHeads.length === 0 && "text-muted-foreground"
                                )}
                              >
                                {/* Changed placeholder so instead of showing select heads when there are none it shows "No available heads" in the placeholder instead of in the dropdown */}
                                <SelectValue placeholder={unassignedHeads.length === 0 ? "No available heads" : "Select head"} />
                              </SelectTrigger>
                              <SelectContent>
                                {unassignedHeads.length === 0 ? (
                                  <div className="px-3 py-2 text-sm text-muted-foreground">
                                    No available heads
                                  </div>
                                ) : (
                                  unassignedHeads.map((head) => (
                                    <SelectItem
                                      key={head.id}
                                      value={head.id.toString()}
                                      className="py-2"
                                    >
                                      {head.firstName} {head.lastName}
                                      <span className="text-muted-foreground ml-1 text-xs">
                                        ({head.email})
                                      </span>
                                    </SelectItem>
                                  ))
                                )}
                              </SelectContent>
                            </Select>
                            <Button
                              size="sm"
                              className="h-9 rounded-lg"
                              disabled={
                                !selectedHeads[dept.id] ||
                                assignDepartmentHead.isPending
                              }
                              onClick={() => handleAssign(dept.id)}
                            >
                              Assign
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </main>
  );
}