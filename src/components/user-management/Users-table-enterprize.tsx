"use client";

import React, {
  useMemo,
  useState,
  useEffect,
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

import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { 
  Download, 
  Plus, 
  Upload, 
  ChevronDown, 
  Trash2, 
  Users, 
  UserCheck, 
  ShieldAlert, 
  Search,
  FileSpreadsheet,
  MoreVertical
} from "lucide-react";
import UserActionsMenu from "./UserActionsMenu";
import { EditUserDrawer } from "./EditUserDrawer";
import { AddUserModal } from "@/app/admin/users/AddUserModal";
import { Card, CardContent } from "@/components/ui/card";

// --- Helpers ---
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

const getUserAvatarColor = (name: string) => {
  const colors = [
    "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800",
    "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800",
    "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800",
    "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800",
    "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-900/30 dark:text-teal-400 dark:border-teal-800",
    "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800",
    "bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-400 dark:border-indigo-800",
    "bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-900/30 dark:text-violet-400 dark:border-violet-800",
    "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200 dark:bg-fuchsia-900/30 dark:text-fuchsia-400 dark:border-fuchsia-800",
    "bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-400 dark:border-rose-800",
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

// --- Columns Definition ---
const userColumns = (
  expandedRow: string | null,
  toggleExpand: (id: string) => void
): ColumnDef<ApiUser, any>[] => [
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
        className="translate-y-[2px]"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        onClick={(e) => e.stopPropagation()}
        className="translate-y-[2px]"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    id: "fullName",
    header: "User Profile",
    cell: ({ row }) => {
      const user = row.original;
     
      const name = fullName(user) || user.username;
     
      const colorClass = getUserAvatarColor(name);

      return (
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9 border border-border/20">
            <AvatarImage src={user.profilePictureUrl || undefined} />
            <AvatarFallback className={`text-xs font-bold ${colorClass}`}>
              {initials(user)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-foreground">
              {name}
            </span>
            <span className="text-xs text-muted-foreground">
              {user.email}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    id: "roles",
    header: "Role Access",
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1.5 max-w-[200px]">
        {row.original.roles?.length ? (
            row.original.roles.map((r) => (
            <Badge 
                key={r.id} 
                variant="secondary" 
                className="rounded-md px-1.5 py-0 text-[10px] font-medium border-border/50 bg-muted/50 text-muted-foreground"
            >
                {r.name.replace("_", " ")}
            </Badge>
            ))
        ) : (
            <span className="text-xs text-muted-foreground italic">No Roles</span>
        )}
      </div>
    ),
  },
  {
    accessorKey: "phoneNumber",
    header: "Phone",
    cell: ({ row }) => (
        <span className="text-xs font-mono text-muted-foreground">
            {row.original.phoneNumber || "—"}
        </span>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Joined",
    cell: ({ row }) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
            {new Date(row.original.createdAt).toLocaleDateString()}
        </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const isActive = !row.original.deleted;
      return (
        <div className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium border ${
            isActive 
            ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
            : "bg-red-50 text-red-700 border-red-200"
        }`}>
          <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-red-500"}`} />
          {isActive ? "Active" : "Inactive"}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div className="flex items-center justify-end">
        <UserActionsMenu user={row.original} />
      </div>
    ),
  },
];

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

  // --- Derived Stats ---
  const stats = useMemo(() => {
    return {
        total: totalElements,
        active: totalElements, // Placeholder
        newThisMonth: Math.floor(totalElements * 0.1) // Placeholder
    }
  }, [totalElements]);

  // --- Event Handlers ---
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

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        toast.info(`Preparing to import ${file.name}...`);
        console.log("Import file:", file.name);
    }
  };

  const handleSave = async () => {
    if (!selectedUser) {
      toast.error("Error: No user is selected for updating.");
      setIsSheetOpen(false);
      return;
    } 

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
        if (statusChanged && formValues.deleted) {
             await deleteUserMutation.mutateAsync(selectedUser.id);
        }
        
        const name = fullName(formValues) || formValues.username;
        return { name };
      },
      {
        loading: "Saving user changes...",
        success: (data) => `User profile for "${data.name}" updated.`,
        error: (err) => `Update failed: ${(err as Error).message}`,
      }
    );
    setIsSheetOpen(false);
  };

  const handleExportSelected = () => {
    const selectedData = table
      .getSelectedRowModel()
      .rows.map((row) => row.original);
    exportToCSV(selectedData);
    toast.success(`Exported ${selectedData.length} rows`);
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
          return `${data.count} users deleted successfully.`;
        },
        error: (err) => `Delete failed: ${(err as Error).message}`,
      }
    );
  };

  return (
    <div className="space-y-6">
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard 
            title="Total Users" 
            value={stats.total} 
            icon={Users} 
            color="text-blue-600" 
            bg="bg-blue-50" 
        />
        <StatCard 
            title="Active Accounts" 
            value={stats.active} 
            icon={UserCheck} 
            color="text-emerald-600" 
            bg="bg-emerald-50" 
        />
        <StatCard 
            title="Pending Actions" 
            value="0" 
            icon={ShieldAlert} 
            color="text-amber-600" 
            bg="bg-amber-50" 
        />
      </div>

      <div className="flex flex-col gap-4">
        {/* --- Toolbar --- */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-background p-1 rounded-lg">
            {/* Left: Search & Filters */}
            <div className="relative w-full sm:w-72">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search users by name, email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                />
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
                {table.getIsSomeRowsSelected() || table.getIsAllRowsSelected() ? (
                    <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-4">
                        <Badge variant="secondary" className="px-2 py-1 h-9">
                            {table.getSelectedRowModel().rows.length} Selected
                        </Badge>
                        <Button size="sm" variant="outline" onClick={handleExportSelected}>
                            <Download className="mr-2 h-4 w-4" /> Export
                        </Button>
                        <Button size="sm" variant="destructive" onClick={handleDeleteSelected}>
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </Button>
                    </div>
                ) : (
                    <>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm" className="h-9">
                                    <FileSpreadsheet className="mr-2 h-4 w-4" />
                                    Actions
                                    <ChevronDown className="ml-2 h-3.5 w-3.5" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <label htmlFor="import-csv" className="cursor-pointer">
                                    <DropdownMenuCheckboxItem onSelect={(e) => e.preventDefault()}>
                                        <Upload className="mr-2 h-4 w-4" /> Import CSV
                                    </DropdownMenuCheckboxItem>
                                </label>
                                <DropdownMenuCheckboxItem onSelect={() => exportToCSV(data)}>
                                    <Download className="mr-2 h-4 w-4" /> Export All
                                </DropdownMenuCheckboxItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <input
                            id="import-csv"
                            type="file"
                            accept=".csv"
                            className="hidden"
                            onChange={handleImport}
                        />

                        <AddUserModal>
                            <Button size="sm" className="h-9">
                                <Plus className="mr-2 h-4 w-4" /> Add User
                            </Button>
                        </AddUserModal>
                    </>
                )}
            </div>
        </div>

        {/* --- Table --- */}
        <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/40">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="hover:bg-transparent">
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} className="h-10 text-xs uppercase font-semibold text-muted-foreground/70">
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
                <TableSkeleton columns={columns.length} />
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
                      className="cursor-pointer hover:bg-muted/40 transition-colors"
                      onClick={() => openEditSheet(row.original)}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="py-3">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  </React.Fragment>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-[400px] text-center"
                  >
                    <div className="flex flex-col items-center justify-center space-y-3">
                        <div className="p-4 rounded-full bg-muted">
                            <Users className="h-8 w-8 text-muted-foreground/50" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-medium">No users found</h3>
                            <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                                No users match your search criteria. Try adjusting your filters or add a new user.
                            </p>
                        </div>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* --- Pagination --- */}
        <div className="flex items-center justify-between px-2">
            <div className="text-xs text-muted-foreground">
                Showing <span className="font-medium">{data.length}</span> of <span className="font-medium">{totalElements}</span> users
            </div>
            <div className="flex items-center space-x-2">
                <Button
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 p-0"
                    disabled={page === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                    <span className="sr-only">Previous</span>
                    &lt;
                </Button>
                <div className="text-xs font-medium">
                    Page {page + 1} of {totalPages || 1}
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 p-0"
                    disabled={page + 1 >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                >
                    <span className="sr-only">Next</span>
                    &gt;
                </Button>
            </div>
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

// --- Internal Components ---

function StatCard({ title, value, icon: Icon, color, bg }: any) {
    return (
      <Card className="border-none shadow-sm bg-background border border-border/50">
        <CardContent className="p-6 flex items-center gap-4">
          <div className={`p-3 rounded-xl ${bg} ${color}`}>
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
            <h2 className="text-2xl font-bold tracking-tight">{value}</h2>
          </div>
        </CardContent>
      </Card>
    )
}

function TableSkeleton({ columns }: { columns: number }) {
    return (
        <>
            {[1, 2, 3, 4, 5].map((i) => (
                <TableRow key={i}>
                    <TableCell colSpan={columns}>
                        <div className="flex items-center gap-4">
                            <div className="h-9 w-9 rounded-full bg-muted animate-pulse" />
                            <div className="space-y-2 flex-1">
                                <div className="h-4 w-[200px] bg-muted animate-pulse rounded" />
                                <div className="h-3 w-[140px] bg-muted/50 animate-pulse rounded" />
                            </div>
                            <div className="h-4 w-20 bg-muted animate-pulse rounded" />
                        </div>
                    </TableCell>
                </TableRow>
            ))}
        </>
    )
}