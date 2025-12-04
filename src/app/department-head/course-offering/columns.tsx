"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CourseOfferingResponse } from "@/lib/api/courseOffering/courseOffering.types";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const columns: ColumnDef<CourseOfferingResponse>[] = [ // <-- FIX: Use full response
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
          <div className="text-xs text-muted-foreground">{row.original.courseCode}</div>
        </div>
    ),
  },
  {
    accessorKey: "creditHour", 
    header: "Credit. Hr",
  },
  {
    accessorKey: "contactHours", 
    header: "Contact. Hr",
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
  },
  {
    accessorKey: "status",
    header: "Status",
  },
  {
    id: "actions",
    cell: ({ row }) => {
      // (Your actions logic is fine)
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
            <DropdownMenuItem>View/Edit Details</DropdownMenuItem>
            <DropdownMenuItem>Manage Schedule</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">
              Delete Offering
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
];