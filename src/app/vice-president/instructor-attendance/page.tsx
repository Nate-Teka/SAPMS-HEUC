"use client";

import { MetricCard } from "@/components/MetricCard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge"; // Ensure this is your UI component, not the icon
import { useGetInstructorAttendanceStats } from "@/lib/api/vice-president/vp.hooks";

// Import ONLY the icons you need from Lucide
import { 
  AlertCircle, 
  Award, 
  ClipboardCheck, 
  Loader2, 
  Users 
} from "lucide-react";

// Import components from Recharts correctly
import { 
  ResponsiveContainer, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  Line, 
  Bar, 
  LineChart, // Recharts component
  BarChart,  // Recharts component
  Tooltip    // Recharts Tooltip
} from "recharts";

export default function InstructorAttendancePage() {
  const { data, isLoading, isError } = useGetInstructorAttendanceStats();
  console.log("Data:",data);
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading Analytics...</span>
      </div>
    );
  }

  if (isError || !data) {
    return <div className="p-8 text-red-500">Error loading attendance data.</div>;
  }

  return (
    <div className="p-6 space-y-6">
      {/* 1. Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricCard
          icon={ClipboardCheck}
          title="Avg. Attendance" 
          value={data.metrics.averageAttendance} 
          iconClassName="bg-gray-100 dark:bg-gray-800 text-success"
        />
        <MetricCard
          icon={Users}
          title="Total Faculty" 
          value={data.metrics.totalFaculty} 
          iconClassName="bg-gray-100 dark:bg-gray-800 text-blue-600"
        />
        <MetricCard
          icon={Award}
          title="Perfect Record" 
          value={data.metrics.perfectAttendance} 
          iconClassName="bg-gray-100 dark:bg-gray-800 text-success"
        />
        <MetricCard
          icon={AlertCircle}
          title="Below Target" 
          value={data.metrics.belowTarget} 
          iconClassName="bg-yellow-50 dark:bg-gray-800 text-warning"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 2. Monthly Trend Chart */}
        <Card>
          <CardHeader> <CardTitle>Monthly Attendance Trend</CardTitle> </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.monthlyTrend}>
                  <CartesianGrid strokeDasharray="1 1" stroke="var(--muted-foreground)" />
                  <XAxis dataKey="month" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                  <Tooltip 
                    cursor={false}
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      color: "var(--foreground)"
                    }}
                  />
                  <Line type="monotone" dataKey="rate" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* 3. Department Comparison */}
        <Card>
          <CardHeader> <CardTitle>Attendance by Department</CardTitle> </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.departmentAttendance}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="department" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}/>
                  <YAxis domain={[0, 100]}  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}/>
                  <Tooltip 
                    cursor={false}
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      color: "var(--foreground)"
                    }}
                  />
                  <Bar dataKey="rate" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 4. Detailed Table */}
      <Card>
        <CardHeader> <CardTitle>Departmental Performance Summary</CardTitle> </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Department</TableHead>
                <TableHead>Faculty Count</TableHead>
                <TableHead>Avg. Attendance</TableHead>
                <TableHead>Perfect Record</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.departmentSummary.map((dept) => (
                <TableRow key={dept.id}>
                  <TableCell className="font-medium">{dept.department}</TableCell>
                  <TableCell>{dept.faculty}</TableCell>
                  <TableCell>{dept.avgAttendance}%</TableCell>
                  <TableCell>{dept.perfectRecord}</TableCell>
                  <TableCell>
                    <Badge variant={dept.status === "Excellent" ? "default" : "destructive"}>
                      {dept.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}