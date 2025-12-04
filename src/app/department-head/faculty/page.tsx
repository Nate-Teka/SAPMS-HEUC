"use client";

import * as React from "react";
import { assignedColumns, getUnassignedColumns } from "./columns";
import { DataTable } from "../course-management/data-table";
import { Toaster } from "sonner";
import {
  Loader2,
  Users,
  UserPlus,
  Building2,
  RefreshCcw,
  Search,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useCurrentUser } from "@/lib/api/auth/auth.hooks";
import {
  useGetInstructorsByDepartment,
  useGetUnassignedInstructors,
  useAssignStaff,
} from "@/lib/api/instructor/instructor.hooks";
import { Instructor } from "@/lib/api/instructor/instructor.types";

export default function StaffManagementPage() {
  const { data: user, isLoading: isLoadingUser } = useCurrentUser();
  const departmentId = user?.departmentId;
  const departmentName = user?.departmentName || "Department";
  const [userToAssign, setUserToAssign] = React.useState<Instructor | null>(
    null
  );
 const [activeTab, setActiveTab] = React.useState("department");

  const {
    data: assignedInstructors,
    isLoading: isLoadingAssigned,
    refetch: refetchAssigned,
  } = useGetInstructorsByDepartment(departmentId!);

  const {
    data: unassignedInstructors,
    isLoading: isLoadingUnassigned,
    refetch: refetchUnassigned,
  } = useGetUnassignedInstructors();

  // --- Mutation ---
  const assignStaffMutation = useAssignStaff(() => {
    setUserToAssign(null);
    refetchAssigned();
    refetchUnassigned();
  });

  // --- Memoized Columns ---
  const unassignedColumns = React.useMemo(
    () => getUnassignedColumns((instructor) => setUserToAssign(instructor)),
    []
  );

  // --- Derived Statistics ---
  const stats = React.useMemo(() => {
    return {
      totalStaff: assignedInstructors?.length || 0,
      availablePool: unassignedInstructors?.length || 0,
      activeNow: Math.floor((assignedInstructors?.length || 0) * 0.8), // Mock data example
    };
  }, [assignedInstructors, unassignedInstructors]);

  // --- Loading Guard ---
  if (isLoadingUser) {
    return (
      <div className="flex h-[calc(100vh-4rem)] w-full items-center justify-center bg-muted/40">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Initializing...</p>
        </div>
      </div>
    );
  }

  if (!departmentId) {
    return (
      <div className="container mx-auto py-10">
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-700">Access Denied</CardTitle>
            <CardDescription className="text-red-600">
              Your user account is not associated with a department.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const handleAssignConfirm = () => {
    if (userToAssign) {
      assignStaffMutation.mutate({
        departmentId: departmentId,
        userId: userToAssign.id,
      });
    }
  };

  return (
    <div className="min-h-screen bg-muted/40 p-4 md:p-8">
      <Toaster position="top-right" richColors />

      <div className="mx-auto grid w-full max-w-7xl gap-6">
        {/* --- Header Section --- */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Staff Management
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage roster and assignments for {departmentName}.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-2"
              onClick={() => {
                refetchAssigned();
                refetchUnassigned();
              }}
            >
              <RefreshCcw className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Refresh
              </span>
            </Button>
          </div>
        </div>

        {/* --- KPI Cards Section --- */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Instructors
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalStaff}</div>
              <p className="text-xs text-muted-foreground">
                Currently assigned to {departmentName}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Available Pool
              </CardTitle>
              <UserPlus className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.availablePool}</div>
              <p className="text-xs text-muted-foreground">
                Unassigned instructors ready for placement
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Department</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold truncate">
                {departmentName}
              </div>
              <p className="text-xs text-muted-foreground">
                Current operating unit
              </p>
            </CardContent>
          </Card>
        </div>

        {/* --- Main Content Tabs --- */}
        <Tabs
          defaultValue="department"
          className="w-full"
          onValueChange={setActiveTab}
        >
          <div className="flex items-center">
            <TabsList>
              <TabsTrigger value="department">My Department</TabsTrigger>
              <TabsTrigger value="unassigned">
                Recruitment Pool
                {stats.availablePool > 0 && (
                  <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-xs">
                    {stats.availablePool}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>
          </div>

          {/* --- Tab 1: Assigned Staff --- */}
          <TabsContent value="department" className="mt-4 space-y-4">
            <Card>
              <CardHeader className="px-6 py-4">
                <CardTitle className="text-lg">Instructors Directory</CardTitle>
                <CardDescription>
                  View and manage current staff members within your department.
                </CardDescription>
              </CardHeader>
              <Separator />
              <CardContent className="p-0">
                {isLoadingAssigned ? (
                  <div className="flex h-64 items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <div className="border-0 shadow-none">
                    {/* Ensure DataTable uses text-sm internally or pass a className */}
                    <DataTable
                      columns={assignedColumns}
                      data={assignedInstructors || []}
                      filterColumnId="email"
                      filterPlaceholder="Filter by email..."
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* --- Tab 2: Unassigned Staff --- */}
          <TabsContent value="unassigned" className="mt-4 space-y-4">
            <Card className="border-dashed border-2">
              <CardHeader className="px-6 py-4">
                <CardTitle className="text-lg">Unassigned Instructors</CardTitle>
                <CardDescription>
                  Select instructors from the list below to onboard them to{" "}
                  <span className="font-medium text-foreground">
                    {departmentName}
                  </span>
                  .
                </CardDescription>
              </CardHeader>
              <Separator />
              <CardContent className="p-0">
                {isLoadingUnassigned ? (
                  <div className="flex h-64 items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <DataTable
                    columns={unassignedColumns}
                    data={unassignedInstructors || []}
                    filterColumnId="email"
                    filterPlaceholder="Find candidate..."
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* --- Confirmation Dialog --- */}
      <AlertDialog
        open={!!userToAssign}
        onOpenChange={() => setUserToAssign(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Assignment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to move{" "}
              <span className="font-semibold text-foreground">
                {userToAssign?.firstName} {userToAssign?.lastName}
              </span>{" "}
              into the <span className="font-semibold">{departmentName}</span>{" "}
              department? This action will grant them department-specific access.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleAssignConfirm}
              disabled={assignStaffMutation.isPending}
              className="bg-primary hover:bg-primary/90"
            >
              {assignStaffMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Confirm Assignment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}