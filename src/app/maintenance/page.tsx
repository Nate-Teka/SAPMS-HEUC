// src/app/maintenance/page.tsx
"use client";

import React from "react";
import { Hammer, RefreshCw, LogOut } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { tokenService } from "@/lib/api/token.service";

export default function MaintenancePage() {
  const router = useRouter();

  const handleLogout = () => {
    tokenService.clearToken();
    router.push("/login");
  };

  const handleRefresh = () => {
    window.location.href = "/dashboard";
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md shadow-lg border-t-4 border-t-amber-500">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto bg-amber-100 p-4 rounded-full w-fit mb-2">
            <Hammer className="h-8 w-8 text-amber-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-slate-800">
            System Under Maintenance
          </CardTitle>
          <CardDescription className="text-base">
            The Student Academic Progress Monitoring System is currently being updated.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 text-sm text-amber-800 text-center">
            <p>
              We are performing scheduled maintenance to improve system performance. 
              Please check back shortly.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <Button 
              onClick={handleRefresh} 
              className="w-full gap-2" 
              variant="primary"
            >
              <RefreshCw className="h-4 w-4" />
              Check Status (Retry)
            </Button>
            
            <Button 
              onClick={handleLogout} 
              variant="outline" 
              className="w-full gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}