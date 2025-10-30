"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "ag-grid-react";
import type {
  ColDef,
  GridApi,
  GridReadyEvent,
  ICellRendererParams,
  ModuleRegistry as ModuleRegistryType,
} from "ag-grid-community";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

ModuleRegistry.registerModules([AllCommunityModule]);

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

import { userService, apiClient } from "@/services/api";
import type { ApiUser, ApiResponse } from "@/types";

/* ----------------------------- Types ----------------------------- */
type Role = { id: number; name: string };
type User = {
  id: number;
  username: string;
  email: string;
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
  phoneNumber?: string | null;
  profilePictureUrl?: string | null;
  createdAt?: string | null;
  roles?: Role[];
  deleted?: boolean;
  fullName?: string; // Computed
  status?: "Active" | "Inactive"; // Computed
  gender?: string | null;
  rolesDisplay?: string;
};

type PagedResponse = {
  content: User[];
  totalElements: number;
};

/* ------------------------- CONFIG / Replace ----------------------- */
const PAGE_SIZE = 20;

/* ----------------------- Helper Renderers ------------------------ */
const AvatarRenderer = (props: ICellRendererParams) => {
  const data = props.data as User | undefined;
  const initials =
    (
      (data?.firstName?.[0] ?? "") + (data?.lastName?.[0] ?? "")
    ).toUpperCase() || (data?.username?.[0] ?? "").toUpperCase();
  const img = data?.profilePictureUrl;
  return (
    <div className="flex items-center gap-3">
      {img ? (
        <img
          src={img}
          alt={data?.username}
          className="w-8 h-8 rounded-full object-cover"
        />
      ) : (
        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-semibold">
          {initials}
        </div>
      )}
      <div className="leading-tight">
        <div className="font-medium">{data?.username}</div>
        <div className="text-xs text-muted-foreground">
          {data?.fullName || "—"}
        </div>
      </div>
    </div>
  );
};

const RolesRenderer = (props: ICellRendererParams) => {
  const roles = (props.value || []) as Role[];
  if (!roles || roles.length === 0)
    return <span className="text-sm text-muted-foreground">—</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {roles.map((r) => (
        <span
          key={r.id}
          className="px-2 py-0.5 rounded-full text-xs bg-slate-100 border text-slate-700"
        >
          {r.name.replace("_", " ")}
        </span>
      ))}
    </div>
  );
};

const DateRenderer = (props: ICellRendererParams) => {
  const d = props.value;
  if (!d) return <span className="text-sm text-muted-foreground">—</span>;
  try {
    return <span className="text-sm">{new Date(d).toLocaleString()}</span>;
  } catch {
    return <span className="text-sm">{d}</span>;
  }
};

const StatusRenderer = (props: ICellRendererParams) => {
  return (
    <span
      className={`px-2 py-1 text-xs rounded-full ${
        props.value === "Active"
          ? "bg-green-500/20 text-green-700"
          : "bg-red-500/20 text-red-700"
      }`}
    >
      {props.value || "—"}
    </span>
  );
};

const ActionsRenderer = (props: ICellRendererParams) => {
  const data = props.data as User;
  const ctx = props.context || {};
  return (
    <div className="flex gap-1 items-center justify-end">
      <button
        onClick={() => ctx.onView?.(data)}
        className="text-[10px] px-1.5 py-0.5 rounded border"
      >
        View
      </button>
      <button
        onClick={() => ctx.onEdit?.(data)}
        className="text-[10px] px-1.5 py-0.5 rounded bg-blue-600 text-white"
      >
        Edit
      </button>
      <button
        onClick={() => ctx.onResetPassword?.(data)}
        className="text-[10px] px-1.5 py-0.5 rounded bg-yellow-400"
      >
        Reset
      </button>
      <button
        onClick={() => ctx.onDelete?.(data)}
        className="text-[10px] px-1.5 py-0.5 rounded bg-red-600 text-white"
      >
        Delete
      </button>
      <Button onClick={() => ctx.onDelete?.(data)} variant="destructive">
        Delete
      </Button>
    </div>
  );
};

/* ---------------------- Main Component --------------------------- */
export default function UserTable() {
  const gridApiRef = useRef<GridApi | null>(null);

  const [rowData, setRowData] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalRows, setTotalRows] = useState<number | undefined>(undefined);
  const [quickFilter, setQuickFilter] = useState("");

  /* ---------- Column defs ---------- */
  const columnDefs = useMemo<ColDef<User>[]>(
    () => [
      {
        headerName: "",
        checkboxSelection: true,
        headerCheckboxSelection: true,
        width: 40,
        pinned: "left",
      },
      {
        headerName: "ID",
        field: "id",
        filter: "agNumberColumnFilter",
        width: 90,
      },
      { headerName: "Username", field: "username", flex: 1, minWidth: 180 },
      { headerName: "Full Name", field: "fullName", minWidth: 200, flex: 1 },
      { headerName: "Email", field: "email", minWidth: 200, flex: 1 },
      { headerName: "Phone", field: "phoneNumber", width: 140 },
      { headerName: "Gender", field: "gender", width: 120 },
      { headerName: "Roles", field: "rolesDisplay", width: 200 },
      { headerName: "Status", field: "status", width: 120 },
      {
        headerName: "Created At",
        field: "createdAt",
        width: 180,
        sortable: true,
      },
    ],
    []
  );

  const defaultColDef = useMemo<ColDef>(
    () => ({
      resizable: true,
      sortable: true,
      filter: true,
      minWidth: 80,
      floatingFilter: true,
    }),
    []
  );

  const components = {
    avatarRenderer: AvatarRenderer,
    rolesRenderer: RolesRenderer,
    dateRenderer: DateRenderer,
    statusRenderer: StatusRenderer,
    actionsRenderer: ActionsRenderer,
  };

  /* fetch users */
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const page = (await userService.getAllUsers()) as ApiResponse<ApiUser>;
      const mappedData = (page.content || []).map((u: ApiUser) => ({
        id: u.id,
        username: u.username,
        email: u.email,
        firstName: u.firstName,
        middleName: u.middleName,
        lastName: u.lastName,
        phoneNumber: u.phoneNumber,
        profilePictureUrl: u.profilePictureUrl,
        createdAt: u.createdAt,
        roles: u.roles || [],
        deleted: u.deleted,
        fullName: [u.firstName, u.middleName, u.lastName]
          .filter(Boolean)
          .join(" "),
        status: u.deleted ? "Inactive" : "Active",
        gender: u.gender || "",
        rolesDisplay: (u.roles || []).map((r) => r.name).join(", "),
      }));

      console.log("UserTable mappedData:", mappedData);

      setRowData(mappedData as User[]);
      setTotalRows(page.totalElements ?? mappedData.length);
    } catch (err) {
      console.error("User fetch error", err);
      setRowData([]);
      setTotalRows(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const onGridReady = (params: GridReadyEvent) => {
    gridApiRef.current = params.api;
    params.api.sizeColumnsToFit?.();
  };

  useEffect(() => {
    if (gridApiRef.current) {
      gridApiRef.current.setGridOption?.("quickFilterText", quickFilter);
    }
  }, [quickFilter]);

  const handleRefresh = async () => fetchUsers();
  const handleExportCsv = () =>
    gridApiRef.current?.exportDataAsCsv?.({ fileName: "users.csv" });

  const handleBulkDelete = async () => {
    const selected = gridApiRef.current?.getSelectedRows() || [];
    if (!selected.length) {
      alert("Select rows to delete");
      return;
    }
    if (!confirm(`Delete ${selected.length} selected users?`)) return;
    for (const r of selected) {
      try {
        await userService.deleteUser(r.id);
        console.log("deleted:", r.id);
      } catch (e) {
        console.error("delete error", e);
      }
    }
    handleRefresh();
  };

  const onView = (u: User) => alert(`View user ${u.username}`);
  const onEdit = (u: User) => alert(`Edit user ${u.username}`);
  const onDelete = async (u: User) => {
    if (!confirm(`Delete ${u.username}?`)) return;
    await userService.deleteUser(u.id);
    handleRefresh();
  };
  const onResetPassword = async (u: User) => {
    if (!confirm(`Reset password for ${u.username}?`)) return;
    await apiClient.post(`/users/${u.id}/reset-password`);
    alert("Password reset triggered");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-5">
        <Input
          className="px-3 py-2 rounded border w-full sm:w-64 "
          placeholder="Quick search..."
          value={quickFilter}
          onChange={(e) => setQuickFilter(e.target.value)}
        />
        <button
          onClick={handleExportCsv}
          className="px-2 py-1 rounded bg-green-600 text-sm text-white hover:bg-green-500"
        >
          Export CSV
        </button>
        <button
          onClick={handleRefresh}
          className="px-2 py-1 rounded text-sm bg-white text-gray-900 hover:bg-indigo-100"
        >
          Refresh
        </button>
        <button
          onClick={handleBulkDelete}
          className="px-2 py-1 rounded text-sm bg-red-700 text-white hover:bg-red-500"
        >
          Delete selected
        </button>

        <div className="ml-auto text-sm text-muted-foreground gap-4">
          {/* <Button>Add new user</Button> */}
          <button
          className="px-2 py-1 rounded text-sm bg-white text-gray-900 hover:bg-indigo-200"
          >Add new user</button>
        </div>
      </div>

      {/* AG Grid */}
      <div className="ag-theme-alpine w-full" style={{ height: 520 }}>
        <AgGridReact
          onGridReady={onGridReady}
          rowData={rowData}
          columnDefs={columnDefs}
          {...({ gridOptions: { theme: "legacy" } } as any)}
          defaultColDef={defaultColDef}
          context={{ onView, onEdit, onDelete, onResetPassword }}
          rowSelection="multiple"
          pagination={true}
          paginationPageSize={PAGE_SIZE}
          animateRows={true}
          suppressRowClickSelection={true}
          rowMultiSelectWithClick={true}
          getRowId={(params) => String((params.data as User).id)}
          sideBar={{ toolPanels: ["columns"], defaultToolPanel: "" }}
        />
      </div>
    </div>
  );
}
