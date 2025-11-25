// /config/menu/menuConfig.ts
import {
  LayoutDashboard,
  Users,
  Shield,
  Building2,
  BookOpen,
  Layers,
  GraduationCap,
  Settings,
  FileText,
  Activity,
  Database,
  KeyRound,
  LifeBuoy,
  ChartBar,
  ClipboardList,
  ServerCog,
  Bell,
  ShieldCheck,
} from "lucide-react"

// System Admin Menu Items
export const systemAdminMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/admin" },

  {
    title: "Administration",
    icon: "Users",
    items: [
      { title: "User Management", url: "/admin/users" },
      { title: "System Settings", url: "/admin/settings" },
      { title: "Role & Permissions", url: "/admin/roles" },
    ],
  },

  {
    title: "Security",
    icon: "Shield",
    items: [
      { title: "Audit Logs", url: "/admin/security/audit-logs" },
      { title: "Login History", url: "/admin/security/login-history" },
      { title: "Security Policies", url: "/admin/security/policies" },
      { title: "Access Control", url: "/admin/security/access-control" },
    ],
  },

  /*{
    title: "System Monitoring",
    icon: "Activity",
    items: [
      { title: "System Health", url: "/admin/monitoring/health" },
      { title: "Performance Metrics", url: "/admin/monitoring/performance" },
      { title: "Server Status", url: "/admin/monitoring/server-status" },
      { title: "Database Status", url: "/admin/monitoring/database" },
      { title: "System Alerts", url: "/admin/monitoring/alerts" },
    ],
  },
*/
  /*{
    title: "Reports & Analytics",
    icon: "ChartBar",
    items: [
      { title: "System Reports", url: "/admin/reports/system" },
      { title: "User Reports", url: "/admin/reports/users" },
      { title: "Activity Reports", url: "/admin/reports/activity" },
      { title: "Usage Analytics", url: "/admin/reports/usage" },
      { title: "Custom Reports", url: "/admin/reports/custom" },
    ],
  },
*/
 /* {
    title: "Configuration",
    icon: "Settings",
    items: [
      { title: "General Settings", url: "/admin/config/general" },
      { title: "Email Configuration", url: "/admin/config/email" },
      { title: "Backup & Recovery", url: "/admin/config/backup" },
      { title: "API Configuration", url: "/admin/config/api" },
      { title: "Integrations", url: "/admin/config/integrations" },
    ],
  },
*/
  {
    title: "Data Management",
    icon: "Database",
    items: [
      { title: "Data Import", url: "/admin/data/import" },
      { title: "Data Export", url: "/admin/data/export" },
      { title: "Data Backup", url: "/admin/data/backup" },
      { title: "Data Cleanup", url: "/admin/data/cleanup" },
      { title: "Data Archival", url: "/admin/data/archival" },
    ],
  },

  /*{
    title: "Maintenance",
    icon: "ServerCog",
    items: [
      { title: "System Updates", url: "/admin/maintenance/updates" },
      { title: "Database Maintenance", url: "/admin/maintenance/database" },
      { title: "Cache Management", url: "/admin/maintenance/cache" },
      { title: "Log Management", url: "/admin/maintenance/logs" },
      { title: "Cleanup Tasks", url: "/admin/maintenance/cleanup" },
    ],
  },
*/
  {
    title: "Notifications",
    icon: "Bell",
    items: [
      { title: "System Notifications", url: "/admin/notifications/system" },
      { title: "Email Templates", url: "/admin/notifications/email-templates" },
      { title: "Notification Settings", url: "/admin/notifications/settings" },
      { title: "Bulk Notifications", url: "/admin/notifications/bulk" },
    ],
  },
];

// Registrar Menu Items
export const registrarMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/registrar/dashboard" },

  {
    title: "Student Records",
    icon: "BookOpen",
    items: [
      { title: "Manage Students", url: "/registrar/students" },
      { title: "Course Enrollment", url: "/registrar/enrollment" },
    ],
  },
];

// Instructor Menu Items
export const instructorMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/instructor/dashboard" },

  {
    title: "My Courses",
    icon: "ClipboardList",
    items: [
      { title: "Attendance", url: "/instructor/attendance" },
      { title: "Gradebook", url: "/instructor/gradebook" },
      { title: "Modality builder", url: "/instructor/modality-builder" },
      { title: "Assessment score", url: "/instructor/assessment-score" },
    ],
  },
];
// Instructor Menu Items
export const departmentHeadMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/instructor/dashboard" },

  {
    title: "My Courses",
    icon: "ClipboardList",
    items: [
      { title: "Modality builder", url: "/department-head/modality-builder" },
      { title: "Course offering builder", url: "/instructor/gradebook" },
      { title: "Assessment score", url: "/instructor/assessment-score" },
    ],
  },
];

// Student Menu Items
export const studentMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/student/dashboard" },

  {
    title: "My Academics",
    icon: "GraduationCap",
    items: [
      { title: "View Grades", url: "/student/grades" },
      { title: "View Attendance", url: "/student/attendance" },
    ],
  },
];