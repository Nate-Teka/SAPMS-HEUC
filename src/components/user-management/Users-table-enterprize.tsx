"use client";

import React, {
  useMemo,
  useState,
  useEffect, // Import useEffect for debouncing
} from "react";

import {
  ColumnDef,
  VisibilityState,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  flexRender,
  SortingState,
  ColumnFiltersState,
  ColumnOrderState,
  RowSelectionState,
} from "@tanstack/react-table";

// --- React Query & Hooks ---
import { useQueryClient } from "@tanstack/react-query";
import {
  useUsers,
  useUpdateUser,
  useUpdateUserPrivileges,
  useDeleteUser,
  useCreateUser,
} from "@/lib/api/users/user.hooks";
import type {
  ApiUser,
  UpdateUserRequest,
  UpdateUserPrivilegesRequest,
} from "@/lib/api/users/user.types";
import { useDebounce } from "@/hooks/useDebounce";

// --- UI Components ---
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "../ui/checkbox";
import { Download, Plus, Upload, ChevronDown, Trash2 } from "lucide-react";
import UserActionsMenu from "./UserActionsMenu";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { IconGripVertical } from "@tabler/icons-react";
import { EditUserDrawer } from "./EditUserDrawer";
import { AddUserModal } from "@/app/admin/users/AddUserModal";

const fullName = (u: Partial<ApiUser>) =>
  `${u.firstName ?? ""} ${u.middleName ?? ""} ${u.lastName ?? ""}`
    .replace(/\s+/g, " ")
    .trim();

const initials = (u: ApiUser) => {
  const name = fullName(u) || u.username;
  return name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
};

const exportToCSV = (data: ApiUser[]) => {
  if (data.length === 0) return;
  const headers = [
    "Full Name",
    "Username",
    "Email",
    "Roles",
    "Phone",
    "Gender",
    "Created At",
    "Status",
  ].join(",");
  const rows = data.map((u) =>
    [
      `"${fullName(u)}"`,
      u.username,
      u.email,
      u.roles?.map((r) => r.name).join("; ") || "",
      u.phoneNumber || "",
      u.gender || "",
      new Date(u.createdAt).toLocaleString(),
      u.deleted ? "Inactive" : "Active",
    ].join(",")
  );
  const csv = [headers, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `users_${new Date().toISOString().split("T")[0]}.csv`;
  link.click();
};

function DragHandle({ id }: { id: number }) {
  const { attributes, listeners } = useSortable({
    id,
  });
  return (
    <Button
      {...attributes}
      {...listeners}
      variant="ghost"
      size="icon"
      className="text-muted-foreground size-7 hover:bg-transparent"
      onClick={(e) => e.stopPropagation()}
    >
      <IconGripVertical className="text-muted-foreground size-3" />
      <span className="sr-only">Drag to reorder</span>
    </Button>
  );
}

// Columns definition is unchanged
const userColumns = (
  expandedRow: string | null,
  toggleExpand: (id: string) => void
): ColumnDef<ApiUser, any>[] => [
  {
    id: "drag",
    header: () => null,
    cell: ({ row }) => <DragHandle id={row.original.id} />,
  },
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        onClick={(e) => e.stopPropagation()}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        onClick={(e) => e.stopPropagation()}
      />
    ),
  },
  {
    id: "avatar",
    header: "",
    cell: ({ row }) => (
      <Avatar className="h-8 w-8">
        <span className="text-sm">{initials(row.original)}</span>
      </Avatar>
    ),
  },
  {
    id: "fullName",
    header: "Full Name",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <div className="font-medium">
          {fullName(row.original) || row.original.username}
        </div>
        <div className="text-xs text-muted-foreground">
          {row.original.username}
        </div>
      </div>
    ),
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => <div className="lowercase">{row.original.email}</div>,
  },
  {
    id: "roles",
    header: "Roles",
    cell: ({ row }) => (
      <div className="flex gap-2">
        {row.original.roles?.map((r) => (
          <Badge key={r.id} variant="outline" className="uppercase text-accen">
            {r.name}
          </Badge>
        ))}
      </div>
    ),
  },
  {
    accessorKey: "phoneNumber",
    header: "Phone",
    cell: ({ row }) => row.original.phoneNumber ?? "—",
  },
  {
    accessorKey: "gender",
    header: "Gender",
    cell: ({ row }) => (row.original.gender ?? "UNSPECIFIED").toString(),
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => new Date(row.original.createdAt).toLocaleString(),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const isActive = !row.original.deleted;
      return (
        <Badge
          variant={isActive ? "secondary" : "destructive"}
          className="flex items-center gap-2 h-8 w-18"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isActive ? "bg-green-400" : "bg-gray-400"
            }`}
          />
          {isActive ? "Active" : "Inactive"}
        </Badge>
      );
    },
  },
  {
    id: "expand",
    header: "",
    cell: ({ row }) => (
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation();
          toggleExpand(row.id);
        }}
        className={`h-8 w-8 p-0 transition-transform ${
          expandedRow === row.id ? "rotate-180" : ""
        }`}
      >
        <ChevronDown className="h-4 w-4" />
      </Button>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div className="flex items-center justify-end gap-2">
        <UserActionsMenu user={row.original} />
      </div>
    ),
  },
];

// --- Static Data ---
const allRoles = [
  { id: 1, name: "SYSTEM_ADMIN" },
  { id: 2, name: "STUDENT" },
  { id: 3, name: "INSTRUCTOR" },
  { id: 4, name: "DEPARTMENT_HEAD" },
  { id: 5, name: "PROGRAM_OFFICER" },
  { id: 6, name: "VICE_PRESIDENT" },
  { id: 7, name: "REGISTRAR" },
];

// ---------------------------------------------------------
// MAIN COMPONENT
// ---------------------------------------------------------
export default function UserTable() {
  // --- State ---
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const toggleExpand = (id: string) =>
    setExpandedRow((prev) => (prev === id ? null : id));
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<ApiUser | null>(null);
  const [formValues, setFormValues] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    username: "",
    email: "",
    phoneNumber: "",
    gender: "",
    deleted: false,
    roles: [] as { id: number; name: string }[],
  });
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  // --- React Query Hooks ---
  const queryClient = useQueryClient();
  const {
    data: usersResponse,
    isLoading,
    isError,
    error,
  } = useUsers(page, size, debouncedSearchQuery);
  const updateUserMutation = useUpdateUser();
  const updateUserPrivilegesMutation = useUpdateUserPrivileges();
  const deleteUserMutation = useDeleteUser();
  const createUserMutation = useCreateUser();

  // --- Data from Query ---
  const data = usersResponse?.content || [];
  const totalPages = usersResponse?.totalPages || 0;
  const totalElements = usersResponse?.totalElements || 0;

  // --- Effects ---
  useEffect(() => {
    setPage(0);
  }, [debouncedSearchQuery]);

  // --- Columns ---
  const columns = useMemo(
    () => userColumns(expandedRow, toggleExpand),
    [expandedRow]
  );

  // --- Table Instance ---
  const table = useReactTable({
    data,
    columns,
    manualPagination: true,
    pageCount: totalPages,
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnVisibility,
      columnOrder,
      columnFilters,
      rowSelection,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  // --- Event Handlers ---
  const openAddSheet = () => {
    setSelectedUser(null);
    setFormValues({
      firstName: "",
      middleName: "",
      lastName: "",
      username: "",
      email: "",
      phoneNumber: "",
      gender: "UNSPECIFIED",
      deleted: false,
      roles: [],
    });
    setIsSheetOpen(true);
  };

  const openEditSheet = (user: ApiUser) => {
    setSelectedUser(user);
    setFormValues({
      firstName: user.firstName ?? "",
      middleName: user.middleName ?? "",
      lastName: user.lastName ?? "",
      username: user.username ?? "",
      email: user.email ?? "",
      phoneNumber: user.phoneNumber ?? "",
      gender: user.gender ?? "",
      deleted: user.deleted ?? false,
      roles: user.roles ?? [],
    });
    setIsSheetOpen(true);
  };

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      setColumnOrder((columnOrder) => {
        const oldIndex = columnOrder.indexOf(active.id as string);
        const newIndex = columnOrder.indexOf(over.id as string);
        return arrayMove(columnOrder, oldIndex, newIndex);
      });
    }
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) console.log("Import file:", file.name);
  };

  const handleSave = async () => {
    // Safety check: This function should only be called for editing
    if (!selectedUser) {
      toast.error("Error: No user is selected for updating.");
      setIsSheetOpen(false);
      return;
    } // --- UPDATE USER ---

    toast.promise(
      async () => {
        const profilePayload: UpdateUserRequest = {
          email: formValues.email,
          firstName: formValues.firstName,
          middleName: formValues.middleName,
          lastName: formValues.lastName,
          gender: formValues.gender ?? selectedUser.gender,
          phoneNumber: formValues.phoneNumber ?? selectedUser.phoneNumber,
          roleIds: formValues.roles.map((r) => r.id.toString()),
        };
        await updateUserMutation.mutateAsync({
          id: selectedUser.id,
          data: profilePayload,
        });

        const privilegePayload: UpdateUserPrivilegesRequest = {
          roleIds: formValues.roles.map((r) => r.id.toString()),
        };
        await updateUserPrivilegesMutation.mutateAsync({
          id: selectedUser.id,
          data: privilegePayload,
        });

        const statusChanged = formValues.deleted !== selectedUser.deleted;
        if (statusChanged) {
          if (formValues.deleted) {
            await deleteUserMutation.mutateAsync(selectedUser.id);
          } else {
            console.warn("Restore endpoint not implemented.");
          }
        }
        const name = fullName(formValues) || formValues.username;
        return { name };
      },
      {
        loading: "Saving user...",
        success: (data) => `User "${data.name}" has been saved.`,
        error: (err) => `Save failed: ${(err as Error).message}`,
      }
    );
    setIsSheetOpen(false);
  };

  // --- Bulk Action Handlers ---
  const handleExportSelected = () => {
    const selectedData = table
      .getSelectedRowModel()
      .rows.map((row) => row.original);
    exportToCSV(selectedData);
  };

  const handleDeleteSelected = () => {
    const selectedRows = table.getSelectedRowModel().rows;
    const selectedIds = selectedRows.map((row) => row.original.id);

    toast.promise(
      async () => {
        const deletePromises = selectedIds.map((id) =>
          deleteUserMutation.mutateAsync(id)
        );
        await Promise.all(deletePromises);
        return { count: selectedIds.length };
      },
      {
        loading: `Deleting ${selectedIds.length} user(s)...`,
        success: (data) => {
          table.resetRowSelection();
          return `${data.count} user(s) deleted.`;
        },
        error: (err) => `Delete failed: ${(err as Error).message}`,
      }
    );
  };

  // --- JSX ---
  return (
    <div className="w-full">
      {/* Top Action Bar (with Bulk Actions) */}
      <div className="flex items-center justify-between py-4">
        <div className="flex items-center gap-3">
          {table.getIsSomeRowsSelected() || table.getIsAllRowsSelected() ? (
            // --- Bulk Actions View ---
            <>
              <span className="text-sm text-muted-foreground">
                {table.getSelectedRowModel().rows.length} row(s) selected
              </span>
              <Button variant="outline" onClick={handleExportSelected}>
                <Download className="mr-2 h-4 w-4" />
                Export Selected
              </Button>
              <Button variant="destructive" onClick={handleDeleteSelected}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Selected
              </Button>
            </>
          ) : (
            // --- Default View ---
            <>
              <AddUserModal>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add User
                </Button>
              </AddUserModal>
              <label htmlFor="import-csv" className="cursor-pointer">
                <Button variant="outline" asChild>
                  <span>
                    <Upload className="mr-2 h-4 w-4" />
                    Import
                  </span>
                </Button>
              </label>
              <input
                id="import-csv"
                type="file"
                accept=".csv"
                className="hidden"
                onChange={handleImport}
              />
              <Button variant="outline" onClick={() => exportToCSV(data)}>
                <Download className="mr-2 h-4 w-4" />
                Export All
              </Button>
            </>
          )}
        </div>

        {/* --- Right Side (Search/Columns) --- */}
        <div className="flex items-center gap-4">
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
            }}
            className="max-w-sm"
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                Columns <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((c) => c.getCanHide())
                .map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={column.getIsVisible()}
                    onCheckedChange={(v) => column.toggleVisibility(!!v)}
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* --- Table --- */}
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  Loading...
                </TableCell>
              </TableRow>
            ) : isError ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-destructive"
                >
                  Error loading users: {(error as Error).message}
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <React.Fragment key={row.id}>
                  <TableRow
                    data-state={row.getIsSelected() && "selected"}
                    className="cursor-pointer hover:bg-muted/50 transition"
                    onClick={() => openEditSheet(row.original)}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                  {expandedRow === row.id && (
                    <TableRow>
                      <TableCell
                        colSpan={columns.length}
                        className="bg-muted/10"
                      >
                        {/* ... (expanded content) ... */}
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="text-center h-24"
                >
                  No users found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* --- Pagination --- */}
      <div className="flex items-center justify-between py-4">
        <div className="text-sm text-muted-foreground">
          {table.getIsSomeRowsSelected() || table.getIsAllRowsSelected() ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => table.resetRowSelection()}
            >
              Clear selection
            </Button>
          ) : (
            <span>
              Showing {data.length} of {totalElements} users
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            Previous
          </Button>
          <span className="text-sm">
            Page {page + 1} of {totalPages || 1}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>

      {/* --- Edit Drawer --- */}
      <EditUserDrawer
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        user={selectedUser}
        formValues={formValues}
        setFormValues={setFormValues}
        allRoles={allRoles}
        onSave={handleSave}
      />
    </div>
  );
}
