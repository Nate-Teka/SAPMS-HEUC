"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/admin/admin.api";
import { 
  Users, 
  ShieldAlert, 
  Activity, 
  Server, 
  FileClock,
  ArrowUpRight,
  UserPlus
} from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: adminApi.getStats,
  });

  if (isLoading) return <DashboardSkeleton />;

  const pieData = stats?.userRoleDistribution 
    ? Object.entries(stats.userRoleDistribution).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <ScrollArea className="h-[calc(100vh-64px)] w-full">
      <div className="flex flex-col p-6 space-y-8 animate-in fade-in duration-500 bg-background/50 min-h-screen">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">System Overview</h1>
            <p className="text-muted-foreground mt-1">
              Monitor system health, user activity, and security alerts.
            </p>
          </div>
          <div className="flex gap-2">
             <Button variant="outline" className="gap-2">
                <FileClock className="w-4 h-4" /> View Logs
             </Button>
             <Link href="/admin/users">
                <Button className="gap-2">
                    <UserPlus className="w-4 h-4" /> Manage Users
                </Button>
             </Link>
          </div>
        </div>

        {/* Top KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard 
            title="Total Users" 
            value={stats?.totalUsers || 0} 
            icon={Users} 
            trend="+5% from last month"
            trendColor="text-emerald-600"
            color="bg-blue-100 text-blue-600"
          />
          <StatCard 
            title="Active Sessions" 
            value={stats?.activeUsersNow || 0} 
            icon={Activity} 
            trend="Current online users"
            trendColor="text-muted-foreground"
            color="bg-emerald-100 text-emerald-600"
          />
          <StatCard 
            title="Security Alerts" 
            value={stats?.recentSecurityAlerts || 0} 
            icon={ShieldAlert} 
            trend="Failed logins (24h)"
            trendColor={stats?.recentSecurityAlerts ? "text-red-600" : "text-muted-foreground"}
            color="bg-red-100 text-red-600"
          />
          <StatCard 
            title="System Status" 
            value="Healthy" 
            icon={Server} 
            trend="Uptime: 99.9%"
            trendColor="text-emerald-600"
            color="bg-purple-100 text-purple-600"
            isText
          />
        </div>

        {/* Charts Section */}
        <div className="grid gap-6 md:grid-cols-7">
          {/* User Distribution Chart */}
          <Card className="col-span-4 border shadow-sm">
            <CardHeader>
              <CardTitle>User Demographics</CardTitle>
              <CardDescription>Distribution of users by system role</CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={pieData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="value" fill="#3b82f6" radius={3} barSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent Security Activity List */}
          <Card className="col-span-3 border shadow-sm">
            <CardHeader>
              <CardTitle>Recent Audit Trail</CardTitle>
              <CardDescription>Latest critical system actions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {stats?.recentAuditLogs?.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No recent activity recorded.</p>
                ) : (
                    stats?.recentAuditLogs?.map((log, i) => (
                        <div key={i} className="flex items-start gap-4">
                            <div className="mt-1 h-2 w-2 rounded-full bg-blue-500" />
                            <div className="flex-1 space-y-1">
                                <p className="text-sm font-medium leading-none">
                                    {log.actionType.replace(/_/g, ' ')}
                                </p>
                                <div className="flex items-center text-xs text-muted-foreground">
                                    <span className="font-semibold text-foreground mr-1">{log.username}</span>
                                    <span> • {new Date(log.timestamp).toLocaleTimeString()}</span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
              </div>
              <div className="mt-6">
                <Link href="/admin/security/audit-logs">
                    <Button variant="ghost" className="w-full text-xs" size="sm">
                        View Full Audit Log <ArrowUpRight className="ml-2 h-3 w-3" />
                    </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ScrollArea>
  );
}

// Stats Card Component
function StatCard({ title, value, icon: Icon, color, trend, trendColor, isText }: any) {
  return (
    <Card className="border shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={`h-8 w-8 rounded-md flex items-center justify-center ${color}`}>
            <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${isText ? "text-lg" : ""}`}>{value}</div>
        <p className={`text-xs mt-1 ${trendColor || "text-muted-foreground"}`}>
          {trend}
        </p>
      </CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="p-8 space-y-8">
        <div className="flex justify-between">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-4">
            {[3-6].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  )
}