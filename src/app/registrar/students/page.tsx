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
import { Card, CardContent } from "@/components/ui/card";
import { PlusCircle, Upload } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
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

const STATUS_OPTIONS = ["ALL", "ACTIVE", "PENDING", "INACTIVE", "GRADUATED", "WITHDRAWN", "DISMISSED"];

export default function StudentManagementPage() {
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = React.useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = React.useState(false);
  const [selectedStudent, setSelectedStudent] = React.useState<Student | null>(null);

  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("ALL");
  const [debouncedSearch] = useDebounce(search, 500);
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });

  const { data: pageData, isLoading: isLoadingStudents } = useGetStudents(
    pagination.pageIndex,
    pagination.pageSize,
    debouncedSearch
  );
  const { data: programs = [] } = useGetPrograms();
  const { data: sections = [] } = useGetSections();

  type StudentsPage = { content: Student[]; totalPages: number };
  const pageDataTyped = pageData as StudentsPage | undefined;
  const students = pageDataTyped?.content ?? [];
  const pageCount = pageDataTyped?.totalPages ?? 0;

  const stats = React.useMemo(() => {
    const total = students.length;
    const active = students.filter((s) => s.status === "ACTIVE").length;
    const pending = students.filter((s) => s.status === "PENDING").length;
    return { total, active, pending };
  }, [students]);

  const filteredStudents = React.useMemo(() => {
    if (statusFilter === "ALL") return students;
    return students.filter((s) => s.status === statusFilter);
  }, [students, statusFilter]);

  const { mutate: registerStudent, isPending: isRegistering } = useRegisterStudent();
  const { mutate: updateStudent, isPending: isUpdating } = useUpdateStudent();
  const { mutate: deleteStudent, isPending: isDeleting } = useDeleteStudent();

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
    <div className="container mx-auto py-10 space-y-8">
      {/* Header + actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Student Management</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setIsBulkModalOpen(true)}>
            <Upload className="mr-2 h-4 w-4" />
            Bulk Import
          </Button>
          <Button onClick={() => setIsAddModalOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Student
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Students</p>
            <p className="text-2xl font-semibold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Active</p>
            <p className="text-2xl font-semibold text-green-600">{stats.active}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Pending Activation</p>
            <p className="text-2xl font-semibold text-amber-600">{stats.pending}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 border rounded-md px-4 py-3 bg-muted/40">
        <Input
          placeholder="Search by name, ID, or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPagination((prev) => ({ ...prev, pageIndex: 0 }));
          }}
          className="max-w-sm"
        />

        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((status) => (
           <Badge
  key={status}
  variant={statusFilter === status ? "primary" : "outline"}
  className="cursor-pointer"
  onClick={() => {
    setStatusFilter(status);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }}
>
  {status}
</Badge>

          ))}
        </div>
      </div>

      {/* Table */}
      {isLoadingStudents ? (
        <Card className="p-6 text-center text-muted-foreground">Loading students...</Card>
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

      {/* Modals */}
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
              This will soft-delete the record for{" "}
              <strong>
                {selectedStudent?.firstName} {selectedStudent?.lastName}
              </strong>
              . Their ID/email can be reused afterwards.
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