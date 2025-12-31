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
} from "@/components/ui/table";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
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
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  X,
  FileDiff,
  Calendar,
  User,
  Clock,
  Database,
  ArrowRightLeft,
  Download,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const getActionBadgeVariant = (action: string) => {
  if (action.includes("CREATE"))
    return {
      variant: "success" as const,
      className:
        "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-emerald-200",
    };
  if (action.includes("DELETE"))
    return {
      variant: "destructive" as const,
      className: "bg-red-100 text-red-700 hover:bg-red-200 border-red-200",
    };
  if (action.includes("ASSIGN") || action.includes("UPDATE"))
    return {
      variant: "primary" as const,
      className: "bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200",
    };
  return {
    variant: "outline" as const,
    className: "bg-gray-100 text-gray-700 border-gray-200",
  };
};

const formatValue = (value: string | null) => {
  if (!value)
    return (
      <span className="text-muted-foreground italic text-xs">No value</span>
    );
  if (value === "DELETED")
    return (
      <Badge variant="destructive" className="text-[10px] px-1 h-5">
        DELETED
      </Badge>
    );
  if (value.startsWith("com.") || value.startsWith("{")) {
    return (
      <code className="text-xs bg-muted p-1 rounded border font-mono break-all">
        {value}
      </code>
    );
  }
  return <span className="text-sm font-medium">{value}</span>;
};

function ValueDiff({ log }: { log: AuditLogResponse }) {
  return (
    <div className="space-y-6 mt-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 rounded-lg bg-red-50/50 border border-red-100">
          <h4 className="text-xs font-semibold text-red-600 uppercase tracking-wider mb-3 flex items-center gap-2">
            <ArrowRightLeft className="h-3 w-3" /> Old Value
          </h4>
          {formatValue(log.oldValue)}
        </div>
        <div className="p-4 rounded-lg bg-emerald-50/50 border border-emerald-100">
          <h4 className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-3 flex items-center gap-2">
            <ArrowRightLeft className="h-3 w-3" /> New Value
          </h4>
          {formatValue(log.newValue)}
        </div>
      </div>
      <Separator />
      <div className="space-y-2">
        <h4 className="text-sm font-medium">Technical Details</h4>
        <div className="text-xs text-muted-foreground font-mono bg-muted/50 p-3 rounded-md space-y-1">
          <p>Entity ID: {log.entityId}</p>
          <p>Entity Type: {log.entityType}</p>
          <p>Timestamp: {log.timestamp}</p>
          <p>Log ID: {log.id}</p>
        </div>
      </div>
    </div>
  );
}

export default function AuditLogTable() {
  const [logs, setLogs] = useState<AuditLogResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  const [filters, setFilters] = useState({
    search: "",
    actionType: "all",
    entityType: "all",
  });

  useEffect(() => {
    setLoading(true);
    fetchAuditLogs(page, size, filters).then((data) => {
      setLogs(data.content);
      setTotalPages(data.totalPages);
      setLoading(false);
    });
  }, [page, size, filters]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(0);
  };

  const clearFilters = () => {
    setFilters({ search: "", actionType: "all", entityType: "all" });
    setPage(0);
  };

  return (
    <Card className="border shadow-sm overflow-hidden">
      <CardHeader className="bg-muted/10 border-b">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-16">
          <div>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" />
              Audit Log Records
            </CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-9 gap-2">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
              <span>Date Range</span>
            </Button>
            <Button variant="outline" size="sm" className="h-9 gap-2">
              <Download className="h-3.5 w-3.5 text-muted-foreground" />
              Export CSV
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="p-4 flex flex-col md:flex-row gap-3 bg-background border-b">
          <div className="relative grow md:max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by User, Entity ID, or keywords..."
              className="pl-9 bg-muted/20 focus:bg-background transition-colors"
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
            <Select
              value={filters.actionType}
              onValueChange={(value) => handleFilterChange("actionType", value)}
            >
              <SelectTrigger className="w-40 bg-muted/20">
                <SelectValue placeholder="Action Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="CREATE_DEPARTMENT">
                  Create Department
                </SelectItem>
                <SelectItem value="DELETE_DEPARTMENT">
                  Delete Department
                </SelectItem>
                <SelectItem value="ASSIGN_DEPARTMENT_HEAD">
                  Assign Head
                </SelectItem>
                <SelectItem value="CREATE_USER">Create User</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={filters.entityType}
              onValueChange={(value) => handleFilterChange("entityType", value)}
            >
              <SelectTrigger className="w-40 bg-muted/20">
                <SelectValue placeholder="Entity Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Entities</SelectItem>
                <SelectItem value="Department">Department</SelectItem>
                <SelectItem value="User">User</SelectItem>
              </SelectContent>
            </Select>
            {(filters.search ||
              filters.actionType !== "all" ||
              filters.entityType !== "all") && (
              <Button
                variant="ghost"
                onClick={clearFilters}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4 mr-1" /> Reset
              </Button>
            )}
          </div>
        </div>

        <div className="relative min-h-[400px]">
          <Table>
            <TableHeader className="bg-muted/5">
              <TableRow>
                <TableHead className="w-[220px] pl-6">User / Actor</TableHead>
                <TableHead className="text-center">Action Performed</TableHead>
                <TableHead className="text-center">Target Entity</TableHead>
                <TableHead className="text-center">Date & Time</TableHead>
                <TableHead className="text-right pr-6">Metadata</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <div className="h-10 w-32 bg-muted/40 rounded-md animate-pulse ml-4" />
                    </TableCell>
                    <TableCell>
                      <div className="h-6 w-24 bg-muted/40 rounded-full animate-pulse mx-auto" />
                    </TableCell>
                    <TableCell>
                      <div className="h-4 w-24 bg-muted/40 rounded animate-pulse mx-auto" />
                    </TableCell>
                    <TableCell>
                      <div className="h-4 w-32 bg-muted/40 rounded animate-pulse mx-auto" />
                    </TableCell>
                    <TableCell>
                      <div className="h-8 w-20 bg-muted/40 rounded ml-auto mr-4 animate-pulse" />
                    </TableCell>
                  </TableRow>
                ))
              ) : logs.length > 0 ? (
                logs.map((log) => {
                  const badgeStyle = getActionBadgeVariant(log.actionType);
                  return (
                    <TableRow
                      key={log.id}
                      className="group hover:bg-muted/30 transition-colors"
                    >
                      <TableCell className="pl-6">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8 border">
                            <AvatarFallback className="text-xs font-bold bg-primary/5 text-primary">
                              {log.username?.substring(0, 2).toUpperCase() ||
                                "SY"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="font-medium text-sm text-foreground">
                              {log.username || "System"}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              ID: {log.id}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="text-center">
                        <Badge
                          variant={badgeStyle.variant}
                          className={`font-medium border ${badgeStyle.className}`}
                        >
                          {log.actionType.replace(/_/g, " ")}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-center">
                        <div className="flex flex-col items-center">
                          <span className="text-sm font-medium">
                            {log.entityType}
                          </span>
                          <span className="text-xs text-muted-foreground font-mono">
                            ID: {log.entityId}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="text-center">
                        <div className="inline-flex items-center gap-2 text-sm text-muted-foreground bg-muted/20 px-2 py-1 rounded-md">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(log.timestamp).toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </TableCell>

                      <TableCell className="text-right pr-6">
                        <Sheet>
                          <SheetTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <FileDiff className="h-4 w-4 mr-2" />
                              Details
                            </Button>
                          </SheetTrigger>
                          <SheetContent className="w-full sm:w-[600px] sm:max-w-[600px]">
                            <SheetHeader className="border-b pb-4 mb-4">
                              <SheetTitle className="flex items-center gap-2">
                                <div className="p-2 bg-primary/10 rounded-full">
                                  <FileDiff className="h-5 w-5 text-primary" />
                                </div>
                                Change Log Details
                              </SheetTitle>
                              <SheetDescription>
                                Detailed comparison of the state before and
                                after the action.
                              </SheetDescription>
                            </SheetHeader>
                            <div className="flex items-center gap-4 py-4 mb-4 bg-muted/30 rounded-lg px-4 border">
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm font-medium">
                                  {log.username}
                                </span>
                              </div>
                              <Separator
                                orientation="vertical"
                                className="h-4"
                              />
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">
                                  {new Date(log.timestamp).toLocaleString()}
                                </span>
                              </div>
                            </div>
                            <ValueDiff log={log} />
                          </SheetContent>
                        </Sheet>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-[300px] text-center">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="p-4 rounded-full bg-muted">
                        <Search className="h-8 w-8 text-muted-foreground/50" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-medium">No audit logs found</h3>
                        <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                          We couldn't find any records matching your filters.
                          Try adjusting the search terms.
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={clearFilters}
                      >
                        Clear Filters
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-between p-4 border-t bg-muted/5">
          <div className="text-xs text-muted-foreground">
            Showing page {page + 1} of {totalPages || 1}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
            >
              <span className="sr-only">Previous</span>
              &lt;
            </Button>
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
      </CardContent>
    </Card>
  );
}
