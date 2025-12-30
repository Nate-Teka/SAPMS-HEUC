"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/admin/admin.api";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
// REMOVED: import { Switch } from "@/components/ui/toggle";  <-- This was causing the error and was unused
import { Label } from "@/components/ui/label";
import { AlertTriangle, Megaphone, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function SystemNotificationsPage() {
  const queryClient = useQueryClient();
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");

  const { data: maintenanceMode, isLoading: loadingStatus } = useQuery({
    queryKey: ["maintenance-status"],
    queryFn: adminApi.getMaintenanceStatus,
  });

  const { mutate: toggleMaintenance, isPending: toggling } = useMutation({
    mutationFn: adminApi.toggleMaintenance,
    onSuccess: (data) => {
      toast.success("System Status Updated", { description: data.message });
      queryClient.invalidateQueries({ queryKey: ["maintenance-status"] });
    },
    onError: () => toast.error("Failed to update maintenance mode"),
  });

  const { mutate: sendBroadcast, isPending: sending } = useMutation({
    mutationFn: () => adminApi.sendBroadcast(broadcastTitle, broadcastMessage),
    onSuccess: () => {
      toast.success("Broadcast Sent", {
        description: "All users have been notified.",
      });
      setBroadcastTitle("");
      setBroadcastMessage("");
    },
    onError: () => toast.error("Failed to send broadcast"),
  });

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          System Communications
        </h1>
        <p className="text-muted-foreground">
          Manage global alerts and system availability.
        </p>
      </div>

      <Card
        className={`border-l-4 ${
          maintenanceMode ? "border-l-red-500" : "border-l-emerald-500"
        }`}
      >
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Maintenance Mode
              </CardTitle>
              <CardDescription>
                When active, only System Administrators can access the system.
                All other users will see a "Service Unavailable" screen.
              </CardDescription>
            </div>
            {maintenanceMode ? (
              <Badge variant="destructive" className="text-sm px-3 py-1">
                ACTIVE
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="text-sm px-3 py-1 bg-emerald-50 text-emerald-700 border-emerald-200"
              >
                INACTIVE
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 bg-muted/40 p-4 rounded-lg border">
            <AlertTriangle
              className={`h-6 w-6 ${
                maintenanceMode ? "text-red-500" : "text-muted-foreground"
              }`}
            />
            <div className="flex-1">
              <Label
                htmlFor="maintenance-mode"
                className="font-semibold text-base"
              >
                {maintenanceMode ? "System is Locked Down" : "System is Online"}
              </Label>
              <p className="text-sm text-muted-foreground">
                {maintenanceMode
                  ? "Regular users cannot log in or perform actions."
                  : "Normal operations are running."}
              </p>
            </div>
            <Button
              variant={maintenanceMode ? "destructive" : "primary"}
              onClick={() => toggleMaintenance(!maintenanceMode)}
              disabled={toggling || loadingStatus}
            >
              {toggling ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {maintenanceMode ? "Disable Maintenance" : "Enable Maintenance"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-blue-600" />
            Global Broadcast
          </CardTitle>
          <CardDescription>
            Send a notification to the dashboard of every registered user.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Subject / Title</Label>
            <Input
              placeholder="e.g. Server Maintenance Tonight"
              value={broadcastTitle}
              onChange={(e) => setBroadcastTitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Message Content</Label>
            <Textarea
              placeholder="e.g. The system will be offline from 10 PM to 12 AM..."
              className="min-h-[120px]"
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
            />
          </div>
          <div className="flex justify-end">
            <Button
              onClick={() => sendBroadcast()}
              disabled={sending || !broadcastTitle || !broadcastMessage}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {sending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Megaphone className="mr-2 h-4 w-4" />
              )}
              Broadcast to All Users
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
