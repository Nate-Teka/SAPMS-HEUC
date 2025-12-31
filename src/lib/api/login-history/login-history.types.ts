// src/lib/api/login-history/login-history.types.ts

export interface LoginLog {
  id: number;
  email: string;
  userId?: number | null;
  timestamp: string;
  success: boolean;
  ipAddress: string;
  userAgent: string;
  failureReason?: string | null;
}

export interface LoginHistoryResponsePage {
  content: LoginLog[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
}
