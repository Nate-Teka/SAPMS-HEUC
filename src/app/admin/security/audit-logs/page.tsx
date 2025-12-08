"use client";

import AuditLogTable from "./AuditLogTable";
import { Activity, ShieldAlert, FileClock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function AuditLogsPage() {
  return (
    <div className="flex flex-col p-6 space-y-6 animate-in fade-in duration-500">
      
      {/* --- Page Header (Reduced Size) --- */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          System Audit Logs
        </h1>
        <p className="text-sm text-muted-foreground">
          Track, monitor, and analyze user activities and system changes.
        </p>
      </div>

      {/* --- KPI Stats Section --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard 
            title="Total Events Logged" 
            value="2,345" 
            icon={FileClock} 
            color="text-blue-600" 
            bg="bg-blue-50/50" 
        />
        <StatCard 
            title="Critical Actions" 
            value="12" 
            icon={ShieldAlert} 
            color="text-red-600" 
            bg="bg-red-50/50" 
            description="Deletions & Privileged Access"
        />
        <StatCard 
            title="Active Sessions" 
            value="89" 
            icon={Activity} 
            color="text-emerald-600" 
            bg="bg-emerald-50/50" 
            description="Users currently logged in"
        />
      </div>

      {/* --- Main Content --- */}
      <AuditLogTable />
    </div>
  );
}

// Helper Component for Stats (Compact Version)
function StatCard({ title, value, icon: Icon, color, bg, description }: any) {
    return (
      <Card className="border shadow-sm bg-background/50 hover:bg-background transition-all">
        <CardContent className="p-5 flex items-start justify-between">
          <div className="space-y-1">
            {/* Smaller Title */}
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {title}
            </p>
            {/* Smaller Value (was 3xl, now 2xl) */}
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
                {value}
            </h2>
            {description && (
                <p className="text-[10px] text-muted-foreground pt-0.5">
                    {description}
                </p>
            )}
          </div>
          <div className={`p-2.5 rounded-lg ${bg} ${color}`}>
            <Icon className="h-5 w-5" />
          </div>
        </CardContent>
      </Card>
    )
}