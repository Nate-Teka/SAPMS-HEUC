import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Program } from "@/lib/api/program/program.types";

const formatDate = (value?: string) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const programColumns: ColumnDef<Program>[] = [
  {
    accessorKey: "code",
    header: "Code",
    cell: ({ row }) => (
      <span className="font-semibold tracking-wide">{row.original.code}</span>
    ),
  },
  {
    accessorKey: "name",
    header: "Program Name",
    cell: ({ row }) => (
      <div className="min-w-[220px] font-medium">{row.original.name}</div>
    ),
  },
  {
    accessorKey: "totalCreditRequired",
    header: "Credits",
    cell: ({ row }) => (
      <Badge variant="secondary">
        {row.original.totalCreditRequired} credits
      </Badge>
    ),
  },
  {
    accessorKey: "departmentName",
    header: "Department",
    enableSorting: false,
    cell: ({ row }) => row.original.departmentName ?? "—",
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => formatDate(row.original.createdAt),
  },
];