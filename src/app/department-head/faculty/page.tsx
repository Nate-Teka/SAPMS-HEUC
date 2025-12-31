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
  ShieldCheck,
  Briefcase,
  UserX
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
  CardFooter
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Instructor } from "@/lib/api/instructor/instructor.types";

export default function StaffManagementPage() {
  const { data: user, isLoading: isLoadingUser } = useCurrentUser();
  const departmentId = user?.departmentId;
  const departmentName = user?.departmentName || "your";
  const [userToAssign, setUserToAssign] = React.useState<Instructor | null>(null);
  const [activeTab, setActiveTab] = React.useState("department");
  console.log("Current user", user);
  const {
    data: assignedInstructors = [],
    isLoading: isLoadingAssigned,
    refetch: refetchAssigned,
  } = useGetInstructorsByDepartment(departmentId!);

  const {
    data: unassignedInstructors = [],
    isLoading: isLoadingUnassigned,
    refetch: refetchUnassigned,
  } = useGetUnassignedInstructors();

  const assignStaffMutation = useAssignStaff(() => {
    setUserToAssign(null);
    refetchAssigned();
    refetchUnassigned();
  });


  const unassignedColumns = React.useMemo(
    () => getUnassignedColumns((instructor) => setUserToAssign(instructor)),
    []
  );

 
  const stats = React.useMemo(() => {
    return {
      totalStaff: assignedInstructors.length,
      availablePool: unassignedInstructors.length,
      activeNow: assignedInstructors.length, 
    };
  }, [assignedInstructors, unassignedInstructors]);

  if (isLoadingUser) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground animate-pulse">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  if (!departmentId) {
    return (
      <div className="container mx-auto py-20 flex justify-center">
        <Card className="w-full max-w-md border-destructive/20 bg-destructive/5">
          <CardHeader>
            <div className="flex items-center gap-3 text-destructive mb-2">
              <ShieldCheck className="h-6 w-6" />
              <CardTitle>Access Restricted</CardTitle>
            </div>
            <CardDescription className="text-destructive/80">
              Your account is not currently associated with any academic department.
            </CardDescription>
          </CardHeader>
          <CardFooter>
             <Button variant="outline" className="w-full">Contact Support</Button>
          </CardFooter>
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
    <ScrollArea className="h-[calc(100vh-64px)] w-full">
    <div className="container mx-auto py-10 space-y-8 animate-in fade-in duration-500">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <Users className="h-8 w-8 text-primary" />
            Staff Management
          </h1>
          <p className="text-muted-foreground mt-1 text-lg">
            Manage instructors and assignments for <span className="font-semibold text-foreground">{departmentName}</span>.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="gap-2 shadow-sm hover:bg-muted/50 transition-colors"
            onClick={() => {
              refetchAssigned();
              refetchUnassigned();
            }}
          >
            <RefreshCcw className="h-4 w-4 text-muted-foreground" />
            Refresh Data
          </Button>
        </div>
      </div>

      <Separator className="bg-border/60" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
            title="Total Instructors" 
            value={stats.totalStaff} 
            icon={Briefcase} 
            description="Assigned to department"
            color="text-blue-600"
            bg="bg-blue-50/50"
        />
        <StatCard 
            title="Recruitment Pool" 
            value={stats.availablePool} 
            icon={UserPlus} 
            description="Unassigned candidates"
            color="text-emerald-600"
            bg="bg-emerald-50/50"
        />
        <StatCard 
            title="Department Unit" 
            value={departmentName} 
            icon={Building2} 
            description="Operating Unit"
            color="text-purple-600"
            bg="bg-purple-50/50"
            isTextValue
        />
      </div>

      <Tabs defaultValue="department" className="w-full" onValueChange={setActiveTab}>
        <div className="flex items-center justify-between mb-6">
             <TabsList className="grid w-full max-w-[400px] grid-cols-2 p-1 bg-muted/50">
                <TabsTrigger value="department" className="data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all">
                    My Department
                </TabsTrigger>
                <TabsTrigger value="unassigned" className="data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all">
                    Unassigned Pool
                    {stats.availablePool > 0 && (
                        <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px] font-bold bg-primary/10 text-primary hover:bg-primary/20">
                            {stats.availablePool}
                        </Badge>
                    )}
                </TabsTrigger>
            </TabsList>
        </div>

        
        <TabsContent value="department" className="space-y-4 focus-visible:outline-none focus-visible:ring-0">
          <Card className="border px-6 shadow-sm overflow-hidden">
             <CardHeader className="bg-muted/10 border-b">
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle className="font-bold">Faculty Members Roster</CardTitle>
                        <CardDescription>Current faculty members active in {departmentName}.</CardDescription>
                    </div>
                </div>
             </CardHeader>
            <CardContent className="p-0">
              {isLoadingAssigned ? (
                 <TableSkeleton />
              ) : assignedInstructors.length > 0 ? (
                <div className="border-0">
                  <DataTable
                    columns={assignedColumns}
                    data={assignedInstructors}
                    filterColumnId="fullName"
                    filterPlaceholder="Filter by name or email..."
                  />
                </div>
              ) : (
                <EmptyState 
                    icon={Users} 
                    title="No Instructors Found" 
                    description="Your department currently has no assigned instructors."
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* --- Tab 2: Unassigned Staff --- */}
        <TabsContent value="unassigned" className="space-y-4 focus-visible:outline-none focus-visible:ring-0">
          <Card className="border shadow-sm overflow-hidden border-l-4 border-l-primary/40">
            <CardHeader className="bg-muted/10 pb-4 border-b">
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle className="text-lg font-semibold flex items-center gap-2">
                             <UserPlus className="h-5 w-5 text-primary" />
                             Available Candidates
                        </CardTitle>
                        <CardDescription>Qualified instructors ready to be assigned.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-0">
              {isLoadingUnassigned ? (
                <TableSkeleton />
              ) : unassignedInstructors.length > 0 ? (
                <DataTable
                  columns={unassignedColumns}
                  data={unassignedInstructors}
                  filterColumnId="fullName"
                  filterPlaceholder="Find candidate by name..."
                />
              ) : (
                <EmptyState 
                    icon={UserX} 
                    title="Pool Empty" 
                    description="There are currently no unassigned instructors available in the system."
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* --- Confirmation Dialog --- */}
      <AlertDialog open={!!userToAssign} onOpenChange={() => setUserToAssign(null)}>
        <AlertDialogContent className="sm:max-w-[500px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-xl">
                 <UserPlus className="h-5 w-5 text-primary" />
                 Confirm Assignment
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base pt-2">
              Are you sure you want to assign <span className="font-semibold text-foreground">{userToAssign?.firstName} {userToAssign?.middleName} {userToAssign?.lastName}</span> to the <span className="font-semibold text-primary">{departmentName}</span> department?
              <br/><br/>
              <span className="text-xs text-muted-foreground bg-muted p-2 rounded block">
                This will grant them access to department resources and course assignments immediately.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4">
            <AlertDialogCancel disabled={assignStaffMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleAssignConfirm();
              }}
              disabled={assignStaffMutation.isPending}
              className="bg-primary text-primary-foreground shadow-md hover:bg-primary/90"
            >
              {assignStaffMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Assigning...
                </>
              ) : (
                "Confirm Assignment"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
    </ScrollArea>
  );
}

function StatCard({ title, value, icon: Icon, description, color, bg, isTextValue }: any) {
    return (
      <Card className="border-none shadow-sm bg-background border border-border/50 hover:shadow-md transition-shadow">
        <CardContent className="p-6 flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
            <h2 className={`font-bold tracking-tight ${isTextValue ? "text-xl truncate max-w-[180px]" : "text-3xl"}`}>
                {value}
            </h2>
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          </div>
          <div className={`p-3 rounded-xl ${bg} ${color}`}>
            <Icon className="h-6 w-6" />
          </div>
        </CardContent>
      </Card>
    )
}

function EmptyState({ icon: Icon, title, description }: any) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center space-y-4 bg-muted/5">
            <div className="p-4 rounded-full bg-muted/20">
                <Icon className="h-10 w-10 text-muted-foreground/50" />
            </div>
            <div className="max-w-xs">
                <h3 className="text-lg font-semibold text-foreground">{title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{description}</p>
            </div>
        </div>
    )
}

function TableSkeleton() {
    return (
        <div className="p-4 space-y-4">
            <div className="h-10 w-full bg-muted/20 rounded-md animate-pulse" />
            <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 w-full bg-muted/10 rounded-md animate-pulse" />
                ))}
            </div>
        </div>
    )
}