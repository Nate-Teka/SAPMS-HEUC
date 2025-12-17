"use client";

import * as React from "react";
import { useDebounce } from "@/hooks/useDebounce";
import {
  useGetStudents,
  useRegisterStudent,
  useUpdateStudent,
  useDeleteStudent,
  useGetPrograms,
} from "@/lib/api/student/student.hooks";
import { useGetSections } from "@/lib/api/section/section.hooks";
import { useGetDepartments } from "@/lib/api/department/department.hooks";
import {
  Student,
  RegisterStudentRequest,
  UpdateStudentRequest,
} from "@/lib/api/student/student.types";
import { PromoteStudentsDialog } from "./PromoteStudentsDialog";
import { getColumns, StudentColumnActions } from "../student-column/column";
import { DataTable } from "../student-column/student-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
    Plus, 
    Upload, 
    Search, 
    Users, 
    UserCheck, 
    Clock, 
    Loader2, 
    Building2,
    FileSpreadsheet,
    MoreHorizontal
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { StudentForm } from "../student-column/student-form";
import { BulkImportModal } from "../student-column/bulkimportmodal";

export default function StudentManagementPage() {
  // --- State Management ---
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = React.useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = React.useState(false);
  const [selectedStudent, setSelectedStudent] = React.useState<Student | null>(null);

  const [search, setSearch] = React.useState("");
  const [statusTab, setStatusTab] = React.useState<string>("ALL"); // Changed to control Tabs
  const [departmentFilter, setDepartmentFilter] = React.useState<string>("ALL");
  const [debouncedSearch] = useDebounce(search, 500);
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });

  // --- API Hooks ---
  const { data: pageData, isLoading: isLoadingStudents } = useGetStudents(
    pagination.pageIndex,
    pagination.pageSize,
    debouncedSearch
  );
  const { data: programs = [] } = useGetPrograms();
  const { data: sections = [] } = useGetSections();
  const { data: departments = [] } = useGetDepartments(); 

  // --- Mutations ---
  const { mutate: registerStudent, isPending: isRegistering } = useRegisterStudent();
  const { mutate: updateStudent, isPending: isUpdating } = useUpdateStudent();
  const { mutate: deleteStudent, isPending: isDeleting } = useDeleteStudent();

  // --- Data Processing ---
  type StudentsPage = { content: Student[]; totalPages: number };
  const pageDataTyped = pageData as StudentsPage | undefined;
  const allStudents = pageDataTyped?.content ?? [];
  const pageCount = pageDataTyped?.totalPages ?? 0;

  // Client-side filtering (Note: Ideally API should handle status/dept filtering for pagination accuracy)
  const filteredStudents = React.useMemo(() => {
      return allStudents.filter(s => {
          const matchesStatus = statusTab === "ALL" ? true : s.status === statusTab;
          const matchesDept = departmentFilter === "ALL" ? true : s.departmentName === departmentFilter;
          return matchesStatus && matchesDept;
      });
  }, [allStudents, statusTab, departmentFilter]);

  const stats = React.useMemo(() => {
    return { 
        total: pageDataTyped?.content.length || 0,
        active: allStudents.filter((s) => s.status === "ACTIVE").length,
        pending: allStudents.filter((s) => s.status === "PENDING").length
    };
  }, [allStudents, pageDataTyped]);

  // --- Handlers ---
  const handleAddSubmit = (data: RegisterStudentRequest) => {
    registerStudent(data, { onSuccess: () => setIsAddModalOpen(false) });
  };

  const handleEditSubmit = (data: UpdateStudentRequest) => {
    if (!selectedStudent) return;
    updateStudent(
      { id: selectedStudent.id, data },
      { onSuccess: () => { setIsEditModalOpen(false); setSelectedStudent(null); } }
    );
  };

  const handleDeleteConfirm = () => {
    if (!selectedStudent) return;
    deleteStudent(selectedStudent.id, {
      onSuccess: () => { setIsDeleteAlertOpen(false); setSelectedStudent(null); },
    });
  };

  // --- Table Configuration ---
  const columnActions: StudentColumnActions = {
    onEdit: (student) => { setSelectedStudent(student); setIsEditModalOpen(true); },
    onDelete: (student) => { setSelectedStudent(student); setIsDeleteAlertOpen(true); },
  };

  const columns = React.useMemo(
    () => getColumns(columnActions, programs, sections),
    [columnActions, programs, sections]
  );

  return (
    <div className="flex flex-col p-6 space-y-8 animate-in fade-in duration-500 bg-background/50 min-h-screen">
      
      {/* 1. Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Student Registry</h1>
          <p className="text-muted-foreground mt-1">
            Manage student enrollments, academic records, and department assignments.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setIsBulkModalOpen(true)} className="gap-2 bg-background shadow-sm">
            <FileSpreadsheet className="h-4 w-4 text-green-600" /> Import CSV
          </Button>
          <PromoteStudentsDialog/>
          <Button onClick={() => setIsAddModalOpen(true)} className="gap-2 shadow-sm">
            <Plus className="h-4 w-4" /> Add Student
          </Button>
        </div>
      </div>

      {/* 2. Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatsCard 
            title="Total Students" 
            value={stats.total} 
            icon={Users} 
            color="bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400" 
        />
        <StatsCard 
            title="Active Enrolled" 
            value={stats.active} 
            icon={UserCheck} 
            color="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400" 
        />
        <StatsCard 
            title="Pending Approval" 
            value={stats.pending} 
            icon={Clock} 
            color="bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400" 
        />
      </div>

      <Separator />

      {/* 3. Main Content Area */}
      <div className="space-y-4">
        
        {/* Tabs & Toolbar */}
        <Tabs defaultValue="ALL" onValueChange={setStatusTab} className="w-full">
            <div className="flex flex-col xl:flex-row items-center justify-between gap-4 mb-4">
                
                {/* Status Tabs */}
                <TabsList className="grid w-full xl:w-auto grid-cols-3 h-10">
                    <TabsTrigger value="ALL">All Students</TabsTrigger>
                    <TabsTrigger value="ACTIVE">Active</TabsTrigger>
                    <TabsTrigger value="PENDING">Pending</TabsTrigger>
                </TabsList>

                {/* Filters & Search */}
                <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto">
                    <div className="relative w-full sm:w-72">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by name, ID, or email..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                            }}
                            className="pl-9 bg-background"
                        />
                    </div>
                    <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                        <SelectTrigger className="w-full sm:w-[200px] bg-background">
                            <div className="flex items-center gap-2 truncate">
                                <Building2 className="h-4 w-4 text-muted-foreground" />
                                <SelectValue placeholder="Department" />
                            </div>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Departments</SelectItem>
                            {departments.map((dept: any) => (
                                <SelectItem key={dept.id} value={dept.name}>{dept.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Table Content */}
            <TabsContent value={statusTab} className="mt-0">
                <Card className="border shadow-sm bg-card">
                    <CardContent className="p-0">
                        {isLoadingStudents ? (
                            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
                                <Loader2 className="h-8 w-8 animate-spin mb-4 text-primary" />
                                <p className="text-sm font-medium">Fetching student records...</p>
                            </div>
                        ) : filteredStudents.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
                                <div className="h-12 w-12 bg-muted rounded-full flex items-center justify-center mb-4">
                                    <Search className="h-6 w-6 opacity-50" />
                                </div>
                                <p className="text-lg font-medium text-foreground">No students found</p>
                                <p className="text-sm">Try adjusting your search or filters.</p>
                                {(search || departmentFilter !== "ALL") && (
                                    <Button 
                                        variant="primary" 
                                        onClick={() => { setSearch(""); setDepartmentFilter("ALL"); }}
                                        className="mt-2"
                                    >
                                        Clear filters
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <DataTable
                                columns={columns}
                                data={filteredStudents}
                                pageCount={pageCount}
                                pageIndex={pagination.pageIndex}
                                pageSize={pagination.pageSize}
                                onPageChange={(pageIndex) => setPagination((prev) => ({ ...prev, pageIndex }))}
                            />
                        )}
                    </CardContent>
                </Card>
            </TabsContent>
            
            {/* Duplicate TabsContent for other values to ensure smooth transitions if needed, 
                or just map them. Since we filter locally based on 'statusTab' state, 
                we technically only need one visual container, but Tabs structure requires Content.
                Here we cheat slightly by using the 'statusTab' state to filter the data passed to one Content 
                or rendering Content for current tab. 
            */}
            {statusTab !== "ALL" && <TabsContent value={statusTab} className="hidden" />} 
        </Tabs>
      </div>

      {/* --- Modals --- */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Register New Student</DialogTitle>
            <DialogDescription>Enter the student's details to create a new record.</DialogDescription>
          </DialogHeader>
          <StudentForm
            mode="add"
            onSubmit={handleAddSubmit}
            isPending={isRegistering}
            onClose={() => setIsAddModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Student Record</DialogTitle>
            <DialogDescription>Modify student information and academic standing.</DialogDescription>
          </DialogHeader>
          {selectedStudent && (
            <StudentForm
              mode="edit"
              initialData={selectedStudent}
              onSubmit={handleEditSubmit}
              isPending={isUpdating}
              onClose={() => setIsEditModalOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action will soft-delete the student record for <strong>{selectedStudent?.firstName} {selectedStudent?.lastName}</strong>.
              This cannot be easily undone from the dashboard.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete Record"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BulkImportModal isOpen={isBulkModalOpen} onClose={() => setIsBulkModalOpen(false)} />
    </div>
  );
}

// --- Helper Component for Stats ---
function StatsCard({ title, value, icon: Icon, color }: { title: string, value: number, icon: any, color: string }) {
    return (
        <Card className="border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
                <div className={`h-8 w-8 rounded-full flex items-center justify-center ${color}`}>
                    <Icon className="h-4 w-4" />
                </div>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
            </CardContent>
        </Card>
    )
}