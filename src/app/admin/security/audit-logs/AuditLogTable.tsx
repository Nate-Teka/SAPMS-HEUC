"use client";

import { useEffect, useState } from "react";
import { fetchAuditLogs } from "@/lib/api/audit-log/audit-log.api";
import { AuditLogResponse } from "@/lib/api/audit-log/audit-log.types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableCaption,
} from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Search, SlidersHorizontal, FileDiff, X } from "lucide-react";

// Helper to get color for action badges
const getActionBadgeVariant = (action: string) => {
  if (action.includes("CREATE")) return "success"; // Assuming you add 'success' variant to your badge
  if (action.includes("DELETE")) return "destructive";
  if (action.includes("ASSIGN") || action.includes("UPDATE")) return "primary";
  return "secondary";
};

// A component to show the old/new value diff
function ValueDiff({ log }: { log: AuditLogResponse }) {
  const formatValue = (value: string | null) => {
    if (!value) return <span className="text-muted-foreground">N/A</span>;
    if (value === "DELETED") return <span className="text-red-500 font-medium">DELETED</span>;
    // Simple attempt to make it readable. Ideally, backend sends JSON.
    if (value.startsWith("com.hopesapms.app.model.")) {
      return <code className="text-xs text-muted-foreground">{value}</code>;
    }
    return <pre className="text-sm">{value}</pre>;
  };

  return (
    <div className="space-y-4 mt-4">
      <div>
        <h4 className="font-semibold mb-1">Old Value</h4>
        {formatValue(log.oldValue)}
      </div>
      <div>
        <h4 className="font-semibold mb-1">New Value</h4>
        {formatValue(log.newValue)}
      </div>
    </div>
  );
}

export default function AuditLogTable() {
  const [logs, setLogs] = useState<AuditLogResponse[]>([]);
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  // --- State for Filters ---
  const [filters, setFilters] = useState({
  search: "",
  actionType: "all",
  entityType: "all",
});

  // --- Fetch data when page or filters change ---
  useEffect(() => {
    // TODO: Update fetchAuditLogs to accept filters
    // For now, it just refetches on page change
    fetchAuditLogs(page, size /*, filters */).then((data) => {
      setLogs(data.content);
      setTotalPages(data.totalPages);
    });
  }, [page, size /*, filters */]); // Add filters to dependency array

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(0); // Reset to first page on filter change
  };

  const clearFilters = () => {
  setFilters({ search: "", actionType: "all", entityType: "all" });
  setPage(0);
};

  return (
    <Card>
      <CardHeader>
        <CardTitle>Audit Logs</CardTitle>
      </CardHeader>
      <CardContent>
        {/* --- Filter Bar --- */}
        <div className="flex flex-wrap gap-2 mb-4">
          <div className="relative flex-grow min-w-[200px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by User or Entity ID..."
              className="pl-8"
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
            />
          </div>
          <Select
            value={filters.actionType}
            onValueChange={(value) => handleFilterChange("actionType", value)}
          >
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="All Actions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              <SelectItem value="CREATE_DEPARTMENT">Create Department</SelectItem>
              <SelectItem value="DELETE_DEPARTMENT">Delete Department</SelectItem>
              <SelectItem value="ASSIGN_DEPARTMENT_HEAD">Assign Head</SelectItem>
              <SelectItem value="CREATE_USER">Create User</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={filters.entityType}
            onValueChange={(value) => handleFilterChange("entityType", value)}
          >
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="All Entities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Entities</SelectItem>
              <SelectItem value="Department">Department</SelectItem>
              <SelectItem value="User">User</SelectItem>
            </SelectContent>
          </Select>
          {/* Add your <DatePickerWithRange /> component here */}
          <Button variant="ghost" onClick={clearFilters} className="text-muted-foreground">
            <X className="h-4 w-4 mr-1" />
            Clear
          </Button>
        </div>

        {/* --- Table --- */}
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Entity ID</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.length > 0 ? (
                logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-medium">{log.username}</TableCell>
                    <TableCell>
                      <Badge variant={getActionBadgeVariant(log.actionType)}>
                        {log.actionType}
                      </Badge>
                    </TableCell>
                    <TableCell>{log.entityType}</TableCell>
                    <TableCell>{log.entityId}</TableCell>
                    <TableCell>
                      {new Date(log.timestamp).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      {/* --- Details Sheet --- */}
                      <Sheet>
                        <SheetTrigger asChild>
                          <Button variant="outline" size="sm">
                            <FileDiff className="h-4 w-4 mr-2" />
                            View Changes
                          </Button>
                        </SheetTrigger>
                        <SheetContent className="w-full sm:w-[540px]">
                          <SheetHeader>
                            <SheetTitle>Log Details (ID: {log.id})</SheetTitle>
                            <SheetDescription>
                              Performed by **{log.username}** on{" "}
                              {new Date(log.timestamp).toLocaleString()}
                            </SheetDescription>
                          </SheetHeader>
                          <ValueDiff log={log} />
                        </SheetContent>
                      </Sheet>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No logs found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* --- Pagination --- */}
        <div className="flex justify-center items-center mt-4">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                className="mt-2"
                  href="#"
                  aria-disabled={page === 0}
                  tabIndex={page === 0 ? -1 : 0}
                  onClick={(e) => {
                    e.preventDefault();
                    if (page === 0) return;
                    setPage((p) => Math.max(p - 1, 0));
                  }}
                />
              </PaginationItem>

              <PaginationItem>
                <span className="px-4 text-sm text-muted-foreground">
                  Page {page + 1} of {totalPages}
                </span>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  href="#"
                  aria-disabled={page + 1 >= totalPages}
                  tabIndex={page + 1 >= totalPages ? -1 : 0}
                  onClick={(e) => {
                    e.preventDefault();
                    if (page + 1 >= totalPages) return;
                    setPage((p) => p + 1);
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </CardContent>
    </Card>
  );
}