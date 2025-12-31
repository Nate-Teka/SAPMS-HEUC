"use client";

import * as React from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  Plus, 
  Search, 
  Users, 
  RefreshCw, 
  Building2, 
  UserCheck, 
  Briefcase,
  AlertCircle,
  MoreVertical,
  CheckCircle2
} from "lucide-react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

const departmentSchema = z.object({
  name: z.string().min(2, "Department name must be at least 2 characters"),
});

type DepartmentFormValues = z.infer<typeof departmentSchema>;

export default function DepartmentManagementPage() {
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [selectedHeads, setSelectedHeads] = React.useState<Record<number, number | undefined>>({});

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

  const filteredDepartments = departments.filter((dept) =>
    dept.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalDepartments = departments.length;
  const totalAssignedHeads = departments.filter((dept) => dept.departmentHeadName).length;
  const totalUnassigned = totalDepartments - totalAssignedHeads;

  const handleRefresh = () => {
    refetchDepartments();
    refetchHeads();
    toast.info("Data refreshed");
  };

  const handleCreateSubmit = (values: DepartmentFormValues) => {
    createDepartment.mutate(values, {
      onSuccess: () => {
        setIsCreateOpen(false); 
        refetchDepartments();
        refetchHeads();
        toast.success("Department Created", {
          description: `${values.name} has been added successfully.`,
        });
      },
      onError: (error) => {
        toast.error("Creation Failed", {
          description: error.message || "Could not create department.",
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
          toast.success("Head Assigned", {
            description: "Department leadership has been updated.",
          });
        },
        onError: (error) => {
          toast.error("Assignment Failed", {
            description: error.message,
          });
        },
      }
    );
  };

  return (
    <main className="flex flex-col p-6 md:p-8 space-y-8 animate-in fade-in duration-500 min-h-screen bg-background/50">
      
      {/* --- Header Section --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Building2 className="h-8 w-8 text-primary" />
            Departments
          </h1>
          <p className="text-muted-foreground text-lg">
            Manage organizational structure and leadership assignments.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh} className="gap-2">
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
          <CreateDepartmentDialog 
            isOpen={isCreateOpen} 
            onOpenChange={setIsCreateOpen} 
            onSubmit={handleCreateSubmit} 
            isPending={createDepartment.isPending} 
          />
        </div>
      </div>

      {/* --- Stats Overview --- */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatsCard 
          title="Total Departments" 
          value={totalDepartments} 
          icon={Briefcase} 
          loading={isLoadingDepartments}
          className="border-l-4 border-l-blue-500"
        />
        <StatsCard 
          title="Heads Assigned" 
          value={totalAssignedHeads} 
          icon={UserCheck} 
          loading={isLoadingDepartments}
          className="border-l-4 border-l-emerald-500"
        />
        <StatsCard 
          title="Vacant Positions" 
          value={totalUnassigned} 
          icon={AlertCircle} 
          loading={isLoadingDepartments}
          className="border-l-4 border-l-amber-500"
        />
      </div>

      {/* --- Main Directory Card --- */}
      <Card className="border shadow-sm bg-card">
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <CardTitle>Department Directory</CardTitle>
            </div>
            <div className="relative w-full md:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search departments..."
                className="pl-9 bg-background"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoadingDepartments ? (
            <div className="p-8 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-[200px]" />
                    <Skeleton className="h-4 w-[150px]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredDepartments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
              <div className="bg-muted/50 p-4 rounded-full mb-3">
                <Building2 className="h-8 w-8 opacity-50" />
              </div>
              <h3 className="text-lg font-medium text-foreground">No departments found</h3>
              <p className="text-sm">Try adjusting your search terms or create a new one.</p>
            </div>
          ) : (
            <div className="rounded-md border-t">
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow>
                    <TableHead className="w-[300px] pl-6">Department Name</TableHead>
                    <TableHead>Leadership Status</TableHead>
                    <TableHead className="text-right pr-6">Management</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDepartments.map((dept) => (
                    <TableRow key={dept.id} className="group hover:bg-muted/30 transition-colors">
                      <TableCell className="pl-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-primary" />
                          </div>
                          <span className="font-semibold text-foreground">{dept.name}</span>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        {dept.departmentHeadName ? (
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8 border border-border">
                              <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${dept.departmentHeadName}`} />
                              <AvatarFallback>{dept.departmentHeadName.substring(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col">
                              <span className="text-sm font-medium text-foreground">{dept.departmentHeadName}</span>
                              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3 text-emerald-500" /> Assigned Head
                              </span>
                            </div>
                          </div>
                        ) : (
                          <Badge variant="outline" className="border-dashed border-amber-300 text-amber-600 bg-amber-50 px-2 py-1">
                            Unassigned
                          </Badge>
                        )}
                      </TableCell>

                      <TableCell className="text-right pr-6">
                        <div className="flex items-center justify-end gap-2">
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
                            <SelectTrigger className="w-[180px] h-9 text-xs">
                              {/* Changed placeholder so instead of showing select heads when there are none it shows "No available heads" in the placeholder instead of in the dropdown */}
                                <SelectValue placeholder={unassignedHeads.length === 0 ? "No available heads" : "Select new head..."} />
                            </SelectTrigger>
                            <SelectContent>
                              {unassignedHeads.length === 0 ? (
                                <div className="p-2 text-xs text-muted-foreground text-center">No candidates available</div>
                              ) : (
                                unassignedHeads.map((head) => (
                                  <SelectItem key={head.id} value={head.id.toString()}>
                                    <div className="flex flex-col text-left">
                                      <span className="font-medium">{head.firstName} {head.lastName}</span>
                                      <span className="text-[10px] text-muted-foreground">{head.email}</span>
                                    </div>
                                  </SelectItem>
                                ))
                              )}
                            </SelectContent>
                          </Select>
                          
                          <Button 
                            size="sm" 
                            variant="primary"
                            disabled={!selectedHeads[dept.id] || assignDepartmentHead.isPending}
                            onClick={() => handleAssign(dept.id)}
                            className="h-9 shadow-sm"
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
    </main>
  );
}

// --- Sub-Components ---

function StatsCard({ title, value, icon: Icon, loading, className }: any) {
  return (
    <Card className={cn("shadow-sm bg-card", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-16" />
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
      </CardContent>
    </Card>
  );
}

function CreateDepartmentDialog({ 
  isOpen, 
  onOpenChange, 
  onSubmit, 
  isPending 
}: { 
  isOpen: boolean; 
  onOpenChange: (open: boolean) => void; 
  onSubmit: (values: DepartmentFormValues) => void;
  isPending: boolean;
}) {
  const form = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: { name: "" },
  });

  // Reset form when dialog closes
  React.useEffect(() => {
    if (!isOpen) form.reset();
  }, [isOpen, form]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="shadow-md gap-2">
          <Plus className="h-4 w-4" /> Create Department
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create Department</DialogTitle>
          <DialogDescription>
            Enter the name for the new department. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Department Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Computer Science" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Creating..." : "Create Department"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}