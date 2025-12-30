"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Instructor } from "@/lib/api/instructor/instructor.types";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, MoreHorizontal, UserPlus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const assignedColumns: ColumnDef<Instructor>[] = [
  {
    accessorKey: "fullName",
    header: "Full Name",
    accessorFn: (row) => `${row.firstName} ${row.middleName} ${row.lastName}`.trim(),
    cell: ({ row }) => {
      const instructor = row.original;
      return `${instructor.firstName} ${instructor.middleName} ${instructor.lastName}`.trim();
    },
  },
  {
    accessorKey: "email",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Email
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const instructor = row.original;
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
            <DropdownMenuItem>View Details</DropdownMenuItem>
            <DropdownMenuItem disabled>Manage Courses</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" disabled>
              Remove from Department
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];

export const getUnassignedColumns = (
  onAssign: (instructor: Instructor) => void
): ColumnDef<Instructor>[] => [
  {
    accessorKey: "fullName",
    header: "Full Name",
    accessorFn: (row) => `${row.firstName} ${row.middleName} ${row.lastName}`.trim(),
    cell: ({ row }) => {
      const instructor = row.original;
      return `${instructor.firstName} ${instructor.middleName} ${instructor.lastName}`.trim();
    },
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const instructor = row.original;
      return (
        <Button
          variant="outline"
          size="sm"
          onClick={() => onAssign(instructor)}
        >
          <UserPlus className="mr-2 h-4 w-4" />
          Assign
        </Button>
      );
    },
  },
];