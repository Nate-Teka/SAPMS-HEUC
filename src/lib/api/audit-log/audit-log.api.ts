// src/lib/api/audit-log/audit-log.api.ts
import apiClient from "@/lib/api/client";
import API_CONFIG from "@/lib/api/config";
import { AuditLogResponsePage } from "./audit-log.types";

export async function fetchAuditLogs(page = 0, size = 10): Promise<AuditLogResponsePage> {
  const response = await apiClient.get(API_CONFIG.ENDPOINTS.AUDIT_LOGS, {
    params: { page, size },
  });
  return response.data;
}