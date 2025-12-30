// src/lib/api/audit-log/audit-log.api.ts
import apiClient from "@/lib/api/client";
import API_CONFIG from "@/lib/api/config";
import { AuditLogResponsePage } from "./audit-log.types";

export async function fetchAuditLogs(
  page = 0, 
  size = 10,
  filters?: { search?: string; actionType?: string; entityType?: string }
): Promise<AuditLogResponsePage> {
  
  const params: any = { 
    page, 
    size,
    sort: "timestamp,desc" 
  };

  if (filters?.search) {
    params.search = filters.search;
  }
  
  if (filters?.actionType && filters.actionType !== "all") {
    params.actionType = filters.actionType;
  }
  
  if (filters?.entityType && filters.entityType !== "all") {
    params.entityType = filters.entityType;
  }

  const response = await apiClient.get(API_CONFIG.ENDPOINTS.AUDIT_LOGS, {
    params,
  });
  
  return response.data;
}