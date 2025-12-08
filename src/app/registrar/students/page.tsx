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
import { useGetDepartments } from "@/lib/api/department/department.hooks"; // Add this hook
import {
  Student,
  RegisterStudentRequest,
  UpdateStudentRequest,
} from "@/lib/api/student/student.types";
import { getColumns, StudentColumnActions } from "../student-column/column";
import { DataTable } from "../student-column/student-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { 
    Plus, 
    Upload, 
    Search, 
    Users, 
    UserCheck,
    Clock,
    Loader2,
    Filter,
    Building2,
    GraduationCap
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
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = React.useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = React.useState(false);
  const [selectedStudent, setSelectedStudent] = React.useState<Student | null>(null);

  // Filters
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("ALL");
  const [departmentFilter, setDepartmentFilter] = React.useState<string>("ALL");
  const [debouncedSearch] = useDebounce(search, 500);
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });

  // Data Fetching
  const { data: pageData, isLoading: isLoadingStudents } = useGetStudents(
    pagination.pageIndex,
    pagination.pageSize,
    debouncedSearch
  );
  const { data: programs = [] } = useGetPrograms();
  const { data: sections = [] } = useGetSections();
  const { data: departments = [] } = useGetDepartments(); // Fetch departments

  type StudentsPage = { content: Student[]; totalPages: number };
  const pageDataTyped = pageData as StudentsPage | undefined;
  
  // Client-side filtering for Department/Status if backend doesn't support it yet
  // Ideally, these params should go to the API. For now, we filter locally or rely on API updates later.
  const allStudents = pageDataTyped?.content ?? [];
  
  const filteredStudents = React.useMemo(() => {
      return allStudents.filter(s => {
          const matchesStatus = statusFilter === "ALL" ? true : s.status === statusFilter;
          const matchesDept = departmentFilter === "ALL" ? true : s.departmentName === departmentFilter;
          return matchesStatus && matchesDept;
      });
  }, [allStudents, statusFilter, departmentFilter]);

  const pageCount = pageDataTyped?.totalPages ?? 0;

  // Real-time Stats
  const stats = React.useMemo(() => {
    return { 
        total: pageDataTyped?.content.length || 0,
        active: allStudents.filter((s) => s.status === "ACTIVE").length,
        pending: allStudents.filter((s) => s.status === "PENDING").length
    };
  }, [allStudents, pageDataTyped]);

  const { mutate: registerStudent, isPending: isRegistering } = useRegisterStudent();
  const { mutate: updateStudent, isPending: isUpdating } = useUpdateStudent();
  const { mutate: deleteStudent, isPending: isDeleting } = useDeleteStudent();

  // Handlers
  const handleAddSubmit = (data: RegisterStudentRequest) => {
    registerStudent(data, { onSuccess: () => setIsAddModalOpen(false) });
  };

  const handleEditSubmit = (data: UpdateStudentRequest) => {
    if (!selectedStudent) return;
    updateStudent(
      { id: selectedStudent.id, data },
      { onSuccess: () => {
          setIsEditModalOpen(false);
          setSelectedStudent(null);
        },
      }
    );
  };

  const handleDeleteConfirm = () => {
    if (!selectedStudent) return;
    deleteStudent(selectedStudent.id, {
      onSuccess: () => {
        setIsDeleteAlertOpen(false);
        setSelectedStudent(null);
      },
    });
  };

  const columnActions: StudentColumnActions = {
    onEdit: (student) => {
      setSelectedStudent(student);
      setIsEditModalOpen(true);
    },
    onDelete: (student) => {
      setSelectedStudent(student);
      setIsDeleteAlertOpen(true);
    },
  };

  const columns = React.useMemo(
    () => getColumns(columnActions, programs, sections),
    [columnActions, programs, sections]
  );

  return (
    <div className="flex flex-col p-6 space-y-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Student Registry</h1>
          <p className="text-sm text-muted-foreground">Manage student records, enrollment status, and biographical data.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsBulkModalOpen(true)} className="gap-2 bg-background">
            <Upload className="h-4 w-4" /> Import CSV
          </Button>
          <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" /> Add Student
          </Button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Students</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{stats.total}</div>
                <p className="text-xs text-muted-foreground mt-1">Registered in system</p>
            </CardContent>
        </Card>
        <Card className="border shadow-sm bg-green-50/30 dark:bg-green-900/10 border-green-100 dark:border-green-900">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-green-600 dark:text-green-400">Active Status</CardTitle>
                <UserCheck className="h-4 w-4 text-green-600 dark:text-green-400" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-foreground">{stats.active}</div>
                <p className="text-xs text-muted-foreground mt-1">Currently enrolled</p>
            </CardContent>
        </Card>
        <Card className="border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
                <Clock className="h-4 w-4 text-amber-600" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-foreground">{stats.pending}</div>
                <p className="text-xs text-muted-foreground mt-1">Awaiting enrollment</p>
            </CardContent>
        </Card>
      </div>

      <Separator />

      {/* Main Content */}
      <Card className="border shadow-sm bg-background">
        <CardContent className="p-0">
            {/* Toolbar */}
            <div className="flex flex-col xl:flex-row items-center justify-between p-4 gap-4 border-b bg-muted/5">
                <div className="relative w-full xl:w-96">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by name or ID..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                        }}
                        className="pl-9 h-9 bg-background"
                    />
                </div>
                
                <div className="flex flex-col sm:flex-row gap-2 w-full xl:w-auto">
                    {/* Department Filter */}
                    <div className="w-full sm:w-[200px]">
                        <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                            <SelectTrigger className="h-9 bg-background border-dashed shadow-sm">
                                <div className="flex items-center gap-2 truncate">
                                    <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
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

                    {/* Status Filter */}
                    <div className="w-full sm:w-[150px]">
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="h-9 bg-background border-dashed shadow-sm">
                                <div className="flex items-center gap-2">
                                    <Filter className="h-3.5 w-3.5 text-muted-foreground" />
                                    <SelectValue placeholder="Status" />
                                </div>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">All Statuses</SelectItem>
                                <SelectItem value="ACTIVE">Active</SelectItem>
                                <SelectItem value="PENDING">Pending</SelectItem>
                                <SelectItem value="INACTIVE">Inactive</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>

            {/* Table */}
            {isLoadingStudents ? (
                <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                    <Loader2 className="h-8 w-8 animate-spin mb-2" />
                    <p className="text-sm">Fetching student records...</p>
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

      {/* Modals (Keep existing imports/logic) */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Add New Student</DialogTitle>
            <DialogDescription>Fill in the form to register a new student.</DialogDescription>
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
            <DialogDescription>Update the student's profile and academic status.</DialogDescription>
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
            <AlertDialogTitle>Remove student?</AlertDialogTitle>
            <AlertDialogDescription>
              This will soft-delete the record for <strong>{selectedStudent?.firstName} {selectedStudent?.lastName}</strong>.
              Their ID/email can be reused afterwards.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BulkImportModal isOpen={isBulkModalOpen} onClose={() => setIsBulkModalOpen(false)} />
    </div>
  );
}