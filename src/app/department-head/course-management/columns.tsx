"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Course } from "@/lib/api/course/course.types"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, GraduationCap, MoreHorizontal } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import Link from "next/link";

export const columns: ColumnDef<Course>[] = [
  {
    accessorKey: "courseCode",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Course Code
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => <div className="font-medium">{row.getValue("courseCode")}</div>,
  },
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => <div className="min-w-[250px]">{row.getValue("title")}</div>,
  },
  {
    accessorKey: "credits",
    header: "Credits",
  },
  {
    accessorKey: "yearLevel",
    header: "Year",
  },
  
  // --- CATEGORY COLUMN ---
  {
    accessorKey: "category",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Category
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const category = row.getValue("category") as string
      
      let variant: "primary" | "secondary" | "outline" = "secondary"
      if (category === "MAJOR") variant = "primary"
      if (category === "SUPPORTIVE") variant = "outline"
      
      return <Badge variant={variant}>{category}</Badge>
    },
  },
  
  {
    accessorKey: "programName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Program
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => row.getValue("programName") || "N/A",
  },

  // --- UPDATED PREREQUISITES COLUMN ---
  {
    id: "prerequisites", // Use 'id' since it's computed
    accessorFn: (row) => row.prerequisites
      .map((p) => `${p.prerequisiteCourseCode} (${p.prerequisiteCourseTitle})`) // Map to code + title
      .join(", "), // Join for display
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Prerequisites
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const prereqs = row.getValue("prerequisites") as string;
      return prereqs || "N/A";
    },
  },

  {
    id: "actions",
    cell: ({ row }) => {
      const course = row.original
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
              onClick={() => navigator.clipboard.writeText(course.courseCode)}
            >
              Copy Course Code
            </DropdownMenuItem>
            <Link href={`/department-head/courses/${course.id}/assessments`}>
                <DropdownMenuItem className="cursor-pointer gap-2">
                    <GraduationCap className="h-4 w-4" /> 
                    Evaluation Scheme
                </DropdownMenuItem>
            </Link>
            <DropdownMenuSeparator />
            <DropdownMenuItem>View Details</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive">Delete Course</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]