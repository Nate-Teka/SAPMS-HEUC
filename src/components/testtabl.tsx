"use client";

import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  ColumnDef,
  CellContext,
} from "@tanstack/react-table";
import { useMemo } from "react";
import { ShieldCheck, Edit, Trash2 } from "lucide-react";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

//
// ────────────────────────────────────────────────
//   USER TYPE
// ────────────────────────────────────────────────
//

export type User = {
  id: number;
  fullName: string;
  username: string;
  email: string;
  status: "Active" | "Inactive";
  auth: "Enabled" | "Disabled";
  avatarUrl?: string;
  roles: string[];
};

//
// ────────────────────────────────────────────────
//   CELL COMPONENTS
// ────────────────────────────────────────────────
//

// Avatar + full name cell
const UserCell = (cell: CellContext<User, unknown>) => {
  const user = cell.row.original;

  return (
    <div className="flex items-center gap-3">
      <Avatar className="h-8 w-8">
        <AvatarImage src={user.avatarUrl} alt={user.fullName} />
        <AvatarFallback>{user.fullName.charAt(0)}</AvatarFallback>
      </Avatar>
      <span className="font-medium text-gray-900">{user.fullName}</span>
    </div>
  );
};

// Status badge cell
const StatusCell = (cell: CellContext<User, unknown>) => {
  const status = cell.getValue() as "Active" | "Inactive";
  const isActive = status === "Active";

  return (
    <div className="flex items-center gap-2">
      <span
        className={`h-2 w-2 rounded-full ${
          isActive ? "bg-green-500" : "bg-red-500"
        }`}
      />
      <span className={isActive ? "text-green-700" : "text-red-700"}>
        {status}
      </span>
    </div>
  );
};

// 2FA Auth cell
const AuthCell = (cell: CellContext<User, unknown>) => {
  const auth = cell.getValue() as "Enabled" | "Disabled";

  return (
    <div className="flex items-center gap-1.5">
      <ShieldCheck className="h-4 w-4 text-gray-400" />
      <span>{auth}</span>
    </div>
  );
};

// Action buttons cell
const ActionCell = (cell: CellContext<User, unknown>) => {
  const user = cell.row.original;

  return (
    <div className="flex gap-4">
      <Button
        onClick={() => console.log("Edit", user)}
      >
        <Edit className="h-4 w-4" />
        Edit
      </Button>

      <Button
        onClick={() => console.log("Delete", user)}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-600"
      >
        <Trash2 className="h-4 w-4" />
        Delete
      </Button>
    </div>
  );
};

//
// ────────────────────────────────────────────────
//   COLUMN DEFINITIONS
// ────────────────────────────────────────────────
//
export const userColumns: ColumnDef<User>[] = [
  {
    accessorKey: "id",
    header: "ID",
  },
  {
    accessorKey: "username",
    header: "Username",
  },
  {
    accessorKey: "fullName",
    header: "Full Name",
    cell: UserCell,
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: (cell) => {
      const email = cell.getValue() as string;
      return (
        <a href={`mailto:${email}`} className="text-blue-600 hover:underline">
          {email}
        </a>
      );
    },
  },
  {
    accessorKey: "phone",
    header: "Phone",
  },
  {
    accessorKey: "gender",
    header: "Gender",
  },
  {
    accessorKey: "roles",
    header: "Roles",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: StatusCell,
  },
  {
    accessorKey: "createdAt",
    header: "Created At",
  },
  {
    id: "actions",
    header: "Actions",
    cell: ActionCell,
  },
];

//
// ────────────────────────────────────────────────
//   MAIN TABLE COMPONENT
// ────────────────────────────────────────────────
//

export default function UserManagementTable({ data }: { data: User[] }) {
  const columns = useMemo(() => userColumns, []);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="rounded-lg border">
      <table className="w-full table-auto">
        <thead className="bg-gray-100">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className="p-3 text-left text-sm font-semibold text-gray-700"
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </th>
              ))}
            </tr>
          ))}
        </thead>

        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className="border-b hover:bg-gray-50 transition"
            >
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="p-3 text-sm text-gray-800">
                  {flexRender(
                    cell.column.columnDef.cell,
                    cell.getContext()
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
