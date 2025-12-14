import apiClient from "@/lib/api/client";

export interface Notification {
  id: number;
  title: string;
  message: string;
  isRead: boolean;
  type: string;
  createdAt: string;
}

export const notificationApi = {
  getAll: async (page = 0) => {
    const { data } = await apiClient.get<{ content: Notification[] }>("/api/notifications", { params: { page, size: 5 } });
    return data.content;
  },
  getUnreadCount: async () => {
    const { data } = await apiClient.get<number>("/api/notifications/unread-count");
    return data;
  },
  markAsRead: async (id: number) => {
    await apiClient.post(`/api/notifications/${id}/read`);
  },
  markAllRead: async () => {
    await apiClient.post(`/api/notifications/read-all`);
  },
};