"use client";

import React from "react";
import { Bell, AlertCircle, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  useNotifications,
  useUnreadCount,
  useMarkRead,
  useMarkAllRead,
} from "@/lib/api/notifications/notifications.hooks";
import { formatDistanceToNow } from "date-fns";

export function NotificationBell() {
  const { data: notifications, isLoading, isError } = useNotifications();
  const { data: unreadCount = 0 } = useUnreadCount();
  const { mutate: markRead } = useMarkRead();
  const { mutate: markAllRead } = useMarkAllRead();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Bell className="h-[1.2rem] w-[1.2rem]" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px] rounded-full"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm" // changed xs to sm as xs isn't standard shadcn
              className="h-6 text-xs text-muted-foreground"
              onClick={(e) => {
                e.preventDefault();
                markAllRead();
              }}
            >
              Mark all read
            </Button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <ScrollArea className="h-[300px]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground space-y-2">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="text-xs">Loading updates...</span>
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center h-40 text-red-500 space-y-2">
              <AlertCircle className="h-6 w-6" />
              <span className="text-xs">Failed to load notifications</span>
            </div>
          ) : notifications?.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground flex flex-col items-center justify-center h-40">
              <div className="bg-muted rounded-full p-3 mb-2">
                <Bell className="h-4 w-4 opacity-50" />
              </div>
              No new notifications
            </div>
          ) : (
            notifications?.map((n) => (
              <DropdownMenuItem
                key={n.id}
                className={`flex flex-col items-start gap-1 p-3 cursor-pointer border-b last:border-0 ${
                  !n.isRead ? "bg-blue-50/50 dark:bg-blue-900/10" : ""
                }`}
                onClick={() => !n.isRead && markRead(n.id)}
              >
                <div className="flex justify-between w-full">
                  <span
                    className={`text-sm ${
                      !n.isRead
                        ? "font-semibold text-foreground"
                        : "font-medium text-muted-foreground"
                    }`}
                  >
                    {n.title}
                  </span>
                  {!n.isRead && (
                    <div className="h-2 w-2 rounded-full bg-blue-600 mt-1 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {n.message}
                </p>
                <span className="text-[10px] text-muted-foreground/60 w-full text-right mt-1">
                  {n.createdAt
                    ? formatDistanceToNow(new Date(n.createdAt), {
                        addSuffix: true,
                      })
                    : "Just now"}
                </span>
              </DropdownMenuItem>
            ))
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}