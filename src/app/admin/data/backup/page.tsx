"use client";

import { useState } from "react";
import apiClient from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Database, Download, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function BackupPage() {
  const [loading, setLoading] = useState(false);

  const handleBackup = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get("/api/admin/backup/download", {
        responseType: "blob",
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `sapms_full_backup_${new Date().toISOString().split('T')}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success("Backup downloaded successfully");
    } catch (error) {
      toast.error("Backup failed. Please check system logs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Data Management</h1>
        <p className="text-muted-foreground">Manage system backups and data retention.</p>
      </div>

      <Card className="border-l-4 border-l-blue-500">
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
               <Database className="h-6 w-6" />
            </div>
            <div>
              <CardTitle>Full System Backup</CardTitle>
              <CardDescription>
                Export all Users, Departments, Courses, and Student Records into a JSON file.
                Use this for disaster recovery.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between bg-muted/50 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle className="h-4 w-4 text-emerald-500" />
              System Status: <strong>Ready for backup</strong>
            </div>
            <Button onClick={handleBackup} disabled={loading} className="gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              Download Backup
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}