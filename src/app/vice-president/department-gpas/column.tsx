"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { ArrowUpIcon, ArrowDownIcon, MinusIcon } from "lucide-react";

export type DepartmentStat = {
  department: string;
  currentGpa: number;
  enrolledStudents: number;
  change: number;
  status: "Excellent" | "Good" | "Average" | "Bad";
};

export const columns: ColumnDef<DepartmentStat>[] = [
  {
    accessorKey: "department",
    header: "Department",
    cell: ({ row }) => <div className="font-medium">{row.getValue("department")}</div>,
  },
  {
    accessorKey: "currentGpa",
    header: "Current GPA",
    cell: ({ row }) => {
      const val = parseFloat(row.getValue("currentGpa"));
      return <div className="font-bold">{val.toFixed(2)}</div>;
    },
  },
  {
    accessorKey: "enrolledStudents",
    header: "Enrolled Students",
  },
  {
    accessorKey: "change",
    header: "Semester Change",
    cell: ({ row }) => {
      const change = row.getValue("change") as number;
      const isPositive = change > 0;
      const isNeutral = change === 0;

      return (
        <div className={`flex items-center ${isPositive ? "text-green-600" : isNeutral ? "text-gray-500" : "text-red-600"}`}>
          {isPositive ? <ArrowUpIcon className="mr-1 h-4 w-4" /> : 
           isNeutral ? <MinusIcon className="mr-1 h-4 w-4" /> : 
           <ArrowDownIcon className="mr-1 h-4 w-4" />}
          {Math.abs(change).toFixed(2)}
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      let variant: "default" | "destructive" | "secondary" | "outline" = "outline"; // Default valid types

      // Adjust badge colors based on your theme
      if (status === "Excellent") variant = "default"; // Usually black/primary
      if (status === "Good") variant = "secondary";    // Usually gray/muted
      if (status === "Bad") variant = "destructive";   // Red

      // Custom coloring using classNames if standard variants aren't enough
      const colorClass = 
        status === "Excellent" ? "bg-green-100 text-green-800 hover:bg-green-100" :
        status === "Good" ? "bg-blue-100 text-blue-800 hover:bg-blue-100" :
        status === "Bad" ? "bg-red-100 text-red-800 hover:bg-red-100" : "";

      return <Badge className={colorClass} variant="outline">{status}</Badge>;
    },
  },
];