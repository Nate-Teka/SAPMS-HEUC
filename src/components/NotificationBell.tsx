"use client";

import React, { useState } from "react";
import {
  Bell,
  CheckCheck,
  Clock,
  Inbox,
  Loader2,
  MessageSquare,
  AlertCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useNotifications,
  useUnreadCount,
  useMarkRead,
  useMarkAllRead,
} from "@/lib/api/notifications/notifications.hooks";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

export function NotificationBell() {
  const { data: notifications = [], isLoading, isError } = useNotifications();
  const { data: unreadCount = 0 } = useUnreadCount();
  const { mutate: markRead } = useMarkRead();
  const { mutate: markAllRead } = useMarkAllRead();
  const [isOpen, setIsOpen] = useState(false);

  const unreadNotifications = notifications.filter((n) => !n.isRead);

  const NotificationList = ({ items }: { items: typeof notifications }) => (
    <div className="flex flex-col gap-1 p-1">
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[200px] text-muted-foreground gap-2">
          <div className="h-12 w-12 rounded-full bg-muted/50 flex items-center justify-center">
            <Inbox className="h-6 w-6 opacity-50" />
          </div>
          <span className="text-sm font-medium">You're all caught up!</span>
        </div>
      ) : (
        items.map((n) => {
          const isRisk = n.type === "AT_RISK";
          const isAcademic = n.type === "ACADEMIC";

          return (
            <DropdownMenuItem
              key={n.id}
              className={cn(
                "flex items-start gap-3 p-3 cursor-pointer rounded-lg focus:bg-muted/50 transition-colors outline-none",
                !n.isRead && "bg-blue-50/60 dark:bg-blue-900/10",
                isRisk &&
                  "bg-red-50/60 dark:bg-red-900/10 border-l-2 border-red-500"
              )}
              onClick={(e) => {
                e.preventDefault();
                if (!n.isRead) markRead(n.id);
              }}
            >
              <div
                className={cn(
                  "mt-1 h-2 w-2 rounded-full shrink-0",
                  isRisk
                    ? "bg-red-600 animate-pulse"
                    : !n.isRead
                    ? "bg-blue-600"
                    : "bg-transparent"
                )}
              />

              <div className="flex flex-col gap-1 w-full overflow-hidden">
                <div className="flex justify-between items-start gap-2">
                  <span
                    className={cn(
                      "text-sm leading-none truncate",
                      !n.isRead
                        ? "font-semibold text-foreground"
                        : "font-medium text-muted-foreground",
                      isRisk ? "text-red-700 dark:text-red-400" : ""
                    )}
                  >
                    {n.title}
                  </span>
                  <span className="text-[10px] text-muted-foreground shrink-0 flex items-center gap-1">
                    {n.createdAt &&
                      formatDistanceToNow(new Date(n.createdAt), {
                        addSuffix: false,
                      })}
                  </span>
                </div>

                <p className="text-xs text-muted-foreground line-clamp-2 leading-snug">
                  {n.message}
                </p>

                {isRisk && (
                  <span className="inline-flex items-center rounded-full border border-red-200 bg-red-100 px-1.5 py-0.5 text-[10px] font-medium text-red-800 mt-1 w-fit">
                    Alert
                  </span>
                )}
              </div>
            </DropdownMenuItem>
          );
        })
      )}
    </div>
  );

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9 rounded-full"
        >
          <Bell className="h-5 w-5 text-muted-foreground" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-red-600 ring-2 ring-background animate-in zoom-in-50" />
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-[380px] p-0 overflow-hidden"
        sideOffset={8}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/30">
          <h4 className="font-semibold text-sm">Notifications</h4>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-auto px-2 py-1 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/50"
              onClick={(e) => {
                e.preventDefault();
                markAllRead();
              }}
            >
              <CheckCheck className="mr-1.5 h-3.5 w-3.5" />
              Mark all read
            </Button>
          )}
        </div>

        {/* Loading / Error States */}
        {isLoading ? (
          <div className="h-[300px] flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : isError ? (
          <div className="h-[300px] flex flex-col items-center justify-center text-red-500 gap-2">
            <AlertCircle className="h-6 w-6" />
            <span className="text-xs">Failed to load notifications</span>
          </div>
        ) : (
          <Tabs defaultValue="all" className="w-full">
            <div className="px-4 pt-2">
              <TabsList className="w-full grid grid-cols-2">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="unread">
                  Unread
                  {unreadCount > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-2 h-5 px-1.5 text-[10px] min-w-[20px] justify-center"
                    >
                      {unreadCount}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>
            </div>

            <ScrollArea className="h-[350px]">
              <TabsContent value="all" className="m-0 border-none outline-none">
                <NotificationList items={notifications} />
              </TabsContent>
              <TabsContent
                value="unread"
                className="m-0 border-none outline-none"
              >
                <NotificationList items={unreadNotifications} />
              </TabsContent>
            </ScrollArea>
          </Tabs>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
