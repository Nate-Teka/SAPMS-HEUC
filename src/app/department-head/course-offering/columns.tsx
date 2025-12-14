"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CourseOfferingResponse } from "@/lib/api/courseOffering/courseOffering.types";
import { Button } from "@/components/ui/button";
import {
  ArrowUpDown,
  MoreHorizontal,
  Pencil,
  CalendarClock,
  Trash2,
  Lock,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

// ✅ CHANGE: Export a function that accepts isArchived
export const getColumns = (
  onEdit: (offering: CourseOfferingResponse) => void,
  isArchived: boolean = false // Default to false if not provided
): ColumnDef<CourseOfferingResponse>[] => [
  {
    accessorKey: "courseTitle",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Course
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="font-medium">
        <div>{row.original.courseTitle}</div>
        <div className="text-xs text-muted-foreground">
          {row.original.courseCode}
        </div>
      </div>
    ),
  },
  {
    accessorKey: "creditHour",
    header: "Cr. Hr",
  },
  {
    accessorKey: "contactHours",
    header: "Cont. Hr",
  },
  {
    accessorKey: "sectionName",
    header: "Section",
  },
  {
    accessorKey: "instructorName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Instructor
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const name = row.original.instructorName;
      return (
        <span className={name === "TBD" ? "text-muted-foreground italic" : ""}>
          {name}
        </span>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      return (
        <Badge variant={status === "ACTIVE" ? "primary" : "secondary"}>
          {status}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const offering = row.original;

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

            <DropdownMenuItem
              onClick={() => onEdit(offering)}
              disabled={isArchived}
            >
              {isArchived ? (
                <Lock className="mr-2 h-4 w-4 opacity-50" />
              ) : (
                <Pencil className="mr-2 h-4 w-4" />
              )}
              View/Edit Details
            </DropdownMenuItem>

            <DropdownMenuItem disabled={isArchived}>
              {isArchived ? (
                <Lock className="mr-2 h-4 w-4 opacity-50" />
              ) : (
                <CalendarClock className="mr-2 h-4 w-4" />
              )}
              Manage Schedule
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              disabled={isArchived}
            >
              {isArchived ? (
                <Lock className="mr-2 h-4 w-4 opacity-50" />
              ) : (
                <Trash2 className="mr-2 h-4 w-4" />
              )}
              Delete Offering
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
