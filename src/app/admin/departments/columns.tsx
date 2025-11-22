// src/app/admin/departments/columns.ts
"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Department } from "@/lib/api/department/department.api";
import {
  useDeleteDepartment,
  useGetUnassignedHeads,
  useAssignDepartmentHead,
} from "@/lib/api/department/department.hooks";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import * as React from "react";

export const departmentColumns: ColumnDef<Department>[] = [
  {
    accessorKey: "name",
    header: "Department Name",
    cell: ({ row }) => (
      <div className="font-medium">{row.getValue("name")}</div>
    ),
  },
  {
    accessorKey: "code",
    header: "Code",
    cell: ({ row }) => row.getValue("code") || "—",
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const dept = row.original;
      const { mutate: deleteDepartment } = useDeleteDepartment();
      const { data: heads } = useGetUnassignedHeads();
      const { mutate: assignHead } = useAssignDepartmentHead();
      const [selectedUserId, setSelectedUserId] = React.useState<
        number | null
      >(null);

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
              onClick={() => navigator.clipboard.writeText(dept.name)}
            >
              Copy Name
            </DropdownMenuItem>
            <DropdownMenuSeparator />

            {/* Assign Department Head */}
            <Dialog>
              <DialogTrigger asChild>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                  Assign Department Head
                </DropdownMenuItem>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Assign Head for {dept.name}</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                  <Select
                    onValueChange={(val) =>
                      setSelectedUserId(parseInt(val, 10))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a Department Head" />
                    </SelectTrigger>
                    <SelectContent>
                      {heads?.map((u: { id: number; firstName: string; lastName: string; email: string }) => (
                        <SelectItem key={u.id} value={u.id.toString()}>
                          {u.firstName} {u.lastName} ({u.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <DialogFooter>
                  <Button
                    disabled={!selectedUserId}
                    onClick={() =>
                      assignHead({
                        departmentId: dept.id,
                        userId: selectedUserId!,
                      })
                    }
                  >
                    Assign
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <DropdownMenuSeparator />

            {/* Delete Department */}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem
                  className="text-destructive"
                  onSelect={(e) => e.preventDefault()} // prevents dropdown auto-close
                >
                  Delete Department
                </DropdownMenuItem>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete <strong>{dept.name}</strong>.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-white hover:bg-destructive/90"
                    onClick={() =>
                      deleteDepartment(dept.id, {
                        onSuccess: () =>
                          toast.success("Department deleted", {
                            description: `"${dept.name}" has been removed.`,
                          }),
                        onError: () =>
                          toast.error("Failed to delete department", {
                            description: "Please try again later.",
                          }),
                      })
                    }
                  >
                    Confirm Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];