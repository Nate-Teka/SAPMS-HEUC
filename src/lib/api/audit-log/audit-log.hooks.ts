// src/lib/api/audit-log/audit-log.hooks.ts
import { useQuery } from "@tanstack/react-query";
import { fetchAuditLogs } from "./audit-log.api";

export function useAuditLogs(page = 0, size = 10) {
  return useQuery({
    queryKey: ["auditLogs", page, size],
    queryFn: () => fetchAuditLogs(page, size),
  });
}