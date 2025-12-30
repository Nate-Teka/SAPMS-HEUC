"use client";

import { useState } from "react";
import { useGetLoginHistory } from "@/lib/api/login-history/login-history.hooks";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldAlert, ShieldCheck, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LoginHistoryPage() {
  const [page, setPage] = useState(0);
  const pageSize = 10;
  const { data, isLoading, isPlaceholderData } = useGetLoginHistory(page, pageSize);

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-500">
      <h1 className="text-3xl font-bold tracking-tight">System Security</h1>

      <Card className="border shadow-sm">
        <CardHeader className="border-b bg-muted/40">
          <CardTitle className="flex items-center gap-2">
            Login History
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin mb-2" />
              <p>Loading records...</p>
            </div>
          ) : (
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead className="[&_tr]:border-b">
                  <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                      User
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                      Status
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                      IP Address
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                      Details
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                      Time
                    </th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {data?.content.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="h-24 text-center align-middle text-muted-foreground">
                        No login records found.
                      </td>
                    </tr>
                  ) : (
                    data?.content.map((log) => (
                      <tr
                        key={log.id}
                        className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                      >
                        <td className="p-4 align-middle">
                          <div className="flex flex-col">
                            <span className="font-medium text-foreground">{log.email}</span>
                            {log.userId && (
                              <span className="text-xs text-muted-foreground">
                                User ID: {log.userId}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-4 align-middle">
                          <Badge
                            variant={log.success ? "success" : "destructive"}
                            className="gap-1"
                          >
                            {log.success ? (
                              <ShieldCheck className="h-3 w-3" />
                            ) : (
                              <ShieldAlert className="h-3 w-3" />
                            )}
                            {log.success ? "Success" : "Failed"}
                          </Badge>
                        </td>
                        <td className="p-4 align-middle font-mono text-xs">
                          {log.ipAddress}
                        </td>
                        <td className="p-4 align-middle text-muted-foreground">
                          {log.failureReason || (
                            <span className="italic opacity-50">No issues</span>
                          )}
                        </td>
                        <td className="p-4 align-middle">
                          {new Date(log.timestamp).toLocaleString(undefined, {
                             dateStyle: 'medium',
                             timeStyle: 'short'
                          })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center justify-end space-x-2 py-4 px-4 border-t bg-muted/20">
            <div className="flex-1 text-sm text-muted-foreground">
                Page {data ? data.number + 1 : 1} of {data?.totalPages || 1}
            </div>
            <div className="space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0 || isLoading}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={!data || page + 1 >= data.totalPages || isPlaceholderData}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}