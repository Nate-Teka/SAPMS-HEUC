"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Student } from "@/lib/api/student/student.types";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export type StudentColumnActions = {
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
};

export const getColumns = (
  actions: StudentColumnActions,
  programs: Array<{ id: number; name: string }>,
  sections: Array<{ id: number; name: string }> = []
): ColumnDef<Student>[] => [
  {
    accessorKey: "studentId",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Student ID
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    id: "name",
    header: "Full Name",
    cell: ({ row }) => {
      const student = row.original;
      return `${student.firstName} ${student.middleName} ${student.lastName}`;
    },
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "programId",
    header: "Program",
    cell: ({ row }) => {
      const program = programs.find((p) => p.id === row.original.programId);
      return program ? program.name : "N/A";
    },
  },
  {
    accessorKey: "departmentName",
    header: "Department",
    cell: ({ row }) => row.original.departmentName ?? "N/A",
  },
  {
    accessorKey: "sectionId",
    header: "Section",
    cell: ({ row }) => {
      const section = sections.find((s) => s.id === row.original.sectionId);
      return section ? section.name : "N/A";
    },
  },
  {
    accessorKey: "yearLevel",
    header: "Year",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status.toLowerCase();
      let variant: "default" | "secondary" | "destructive" | "outline" =
        "secondary";
      if (status === "active") variant = "default";
      if (status === "pending") variant = "secondary";
      if (status === "withdrawn" || status === "dismissed")
        variant = "destructive";
      if (status === "graduated") variant = "outline";

      return <Badge className="capitalize">{status}</Badge>;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const student = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => actions.onEdit(student)}>
              Edit Student
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => actions.onDelete(student)}
              className="text-destructive"
            >
              Delete Student
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];