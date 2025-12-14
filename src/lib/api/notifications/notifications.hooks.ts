import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { notificationApi } from "./notifications.api";

export const useNotifications = () => {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationApi.getAll(),
    refetchInterval: 30000, // Poll every 30s
  });
};

export const useUnreadCount = () => {
  return useQuery({
    queryKey: ["notifications-count"],
    queryFn: notificationApi.getUnreadCount,
    refetchInterval: 30000,
  });
};

export const useMarkRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationApi.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-count"] });
    },
  });
};

export const useMarkAllRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationApi.markAllRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-count"] });
    },
  });
};