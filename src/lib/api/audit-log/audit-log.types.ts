// src/lib/api/audit-log/audit-log.types.ts
export interface AuditLogResponse {
  id: number;
  username: string;
  actionType: string;
  entityType: string;
  entityId: number;
  timestamp: string;
  oldValue: string;
  newValue: string;
}

export interface AuditLogResponsePage {
  content: AuditLogResponse[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}