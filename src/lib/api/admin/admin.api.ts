import apiClient from "@/lib/api/client";

export interface AdminStats {
  totalUsers: number;
  totalStudents: number;
  totalInstructors: number;
  activeUsersNow: number;
  recentSecurityAlerts: number;
  userRoleDistribution: Record<string, number>;
  recentAuditLogs: any[];
}

export const adminApi = {
  getStats: async () => {
    const { data } = await apiClient.get<AdminStats>(
      "/api/admin/dashboard-stats"
    );
    return data;
  },
  toggleMaintenance: async (enable: boolean) => {
    const { data } = await apiClient.post(
      `/api/admin/login-history/maintenance/toggle?enable=${enable}`
    );
    return data;
  },

  getMaintenanceStatus: async () => {
    const { data } = await apiClient.get<boolean>(
      "/api/admin/login-history/maintenance/status"
    );
    return data;
  },

  sendBroadcast: async (title: string, message: string) => {
    const { data } = await apiClient.post(
      "/api/admin/login-history/broadcast",
      null,
      {
        params: { title, message },
      }
    );
    return data;
  },
};
