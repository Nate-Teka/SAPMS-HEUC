import {
    TvMinimal,
    Users,
    BookUser,
    ClipboardEdit,
    BookCheck,
    CalendarClock,
    UserCheck,
    GraduationCap,
    BarChart3,
    Settings,
    Shield,
    Database,
    FileText,
    Activity,
    Globe,
    Lock,
    Eye,
    AlertTriangle,
    HardDrive,
    Network,
    Monitor,
    Key,
    UserCog,
    Bell,
    Search,
    Filter
} from "lucide-react";

// This file defines the navigation menu for each user role in the system.

// --- Icon Type Definition ---
// This defines the type for the icon components we use from lucide-react.
type Icon = typeof TvMinimal;

// --- Menu Structure Definitions ---
// Defines the structure for a single navigation link.
export interface SubMenuItem {
    id: string;
    label: string;
    path: string; // The URL path for the link
}

// Defines the structure for a top-level menu category, which can contain sub-items.
export interface MenuItem {
    id: string;
    label: string;
    icon: Icon;
    collapsible: boolean;
    subItems?: SubMenuItem[];
}

// --- Role-Specific Menu Configurations ---

// Menu for System Administrators
// Comprehensive system administration with multiple categories
const systemAdminMenu: MenuItem[] = [
    {
        id: "administration",
        label: "Administration",
        icon: TvMinimal,
        collapsible: true,
        subItems: [
            { id: "user-management", label: "User Management", path: "/test/user-managment" },
            { id: "system-settings", label: "System Settings", path: "/administration/settings" },
            { id: "role-management", label: "Role & Permissions", path: "/administration/roles" },
            { id: "department-management", label: "Departments", path: "/administration/departments" },
        ],
    },
    {
        id: "security",
        label: "Security",
        icon: Shield,
        collapsible: true,
        subItems: [
            { id: "audit-logs", label: "Audit Logs", path: "/admin/security/audit-logs" },
            { id: "login-history", label: "Login History", path: "/admin/security/login-history" },
            { id: "security-policies", label: "Security Policies", path: "/admin/security/policies" },
            { id: "access-control", label: "Access Control", path: "/admin/security/access-control" },
            { id: "two-factor-auth", label: "2FA Management", path: "/admin/security/2fa" },
        ],
    },
    {
        id: "system-monitoring",
        label: "System Monitoring",
        icon: Activity,
        collapsible: true,
        subItems: [
            { id: "system-health", label: "System Health", path: "/admin/monitoring/health" },
            { id: "performance", label: "Performance Metrics", path: "/admin/monitoring/performance" },
            { id: "server-status", label: "Server Status", path: "/admin/monitoring/server-status" },
            { id: "database-status", label: "Database Status", path: "/admin/monitoring/database" },
            { id: "alerts", label: "System Alerts", path: "/admin/monitoring/alerts" },
        ],
    },
    {
        id: "reports",
        label: "Reports & Analytics",
        icon: BarChart3,
        collapsible: true,
        subItems: [
            { id: "system-reports", label: "System Reports", path: "/admin/reports/system" },
            { id: "user-reports", label: "User Reports", path: "/admin/reports/users" },
            { id: "activity-reports", label: "Activity Reports", path: "/admin/reports/activity" },
            { id: "usage-analytics", label: "Usage Analytics", path: "/admin/reports/usage" },
            { id: "custom-reports", label: "Custom Reports", path: "/admin/reports/custom" },
        ],
    },
    {
        id: "configuration",
        label: "Configuration",
        icon: Settings,
        collapsible: true,
        subItems: [
            { id: "general-settings", label: "General Settings", path: "/admin/config/general" },
            { id: "email-settings", label: "Email Configuration", path: "/admin/config/email" },
            { id: "backup-settings", label: "Backup & Recovery", path: "/admin/config/backup" },
            { id: "api-settings", label: "API Configuration", path: "/admin/config/api" },
            { id: "integration-settings", label: "Integrations", path: "/admin/config/integrations" },
        ],
    },
    {
        id: "data-management",
        label: "Data Management",
        icon: Database,
        collapsible: true,
        subItems: [
            { id: "data-import", label: "Data Import", path: "/admin/data/import" },
            { id: "data-export", label: "Data Export", path: "/admin/data/export" },
            { id: "data-backup", label: "Data Backup", path: "/admin/data/backup" },
            { id: "data-cleanup", label: "Data Cleanup", path: "/admin/data/cleanup" },
            { id: "data-archival", label: "Data Archival", path: "/admin/data/archival" },
        ],
    },
    {
        id: "maintenance",
        label: "Maintenance",
        icon: HardDrive,
        collapsible: true,
        subItems: [
            { id: "system-updates", label: "System Updates", path: "/admin/maintenance/updates" },
            { id: "database-maintenance", label: "Database Maintenance", path: "/admin/maintenance/database" },
            { id: "cache-management", label: "Cache Management", path: "/admin/maintenance/cache" },
            { id: "log-management", label: "Log Management", path: "/admin/maintenance/logs" },
            { id: "cleanup-tasks", label: "Cleanup Tasks", path: "/admin/maintenance/cleanup" },
        ],
    },
    {
        id: "notifications",
        label: "Notifications",
        icon: Bell,
        collapsible: true,
        subItems: [
            { id: "system-notifications", label: "System Notifications", path: "/admin/notifications/system" },
            { id: "email-templates", label: "Email Templates", path: "/admin/notifications/email-templates" },
            { id: "notification-settings", label: "Notification Settings", path: "/admin/notifications/settings" },
            { id: "bulk-notifications", label: "Bulk Notifications", path: "/admin/notifications/bulk" },
        ],
    },
];

// Menu for Registrars
// Focuses on student records and enrollment management.
const registrarMenu: MenuItem[] = [
    {
        id: "student-records",
        label: "Student Records",
        icon: BookUser,
        collapsible: true,
        subItems: [
            { id: "manage-students", label: "Manage Students", path: "/registrar/students" },
            { id: "enrollment", label: "Course Enrollment", path: "/registrar/enrollment" },
        ],
    },
];

// Menu for Instructors
// Focuses on course management, grading, and attendance.
const instructorMenu: MenuItem[] = [
    {
        id: "my-courses",
        label: "My Courses",
        icon: ClipboardEdit,
        collapsible: true,
        subItems: [
            { id: "gradebook", label: "Gradebook", path: "/instructor/gradebook" },
            { id: "attendance", label: "Attendance", path: "/instructor/attendance" },
        ],
    },
];

// Menu for Students
// Provides access to personal academic information.
const studentMenu: MenuItem[] = [
    {
        id: "my-academics",
        label: "My Academics",
        icon: GraduationCap,
        collapsible: true,
        subItems: [
            { id: "my-grades", label: "View Grades", path: "/student/grades" },
            { id: "my-attendance", label: "View Attendance", path: "/student/attendance" },
        ],
    },
];


// --- Main Menu Configuration Object ---
// A map that links a role name to its specific menu configuration.
export const menuConfig: Record<string, MenuItem[]> = {
    SYSTEM_ADMIN: systemAdminMenu,
    REGISTRAR: registrarMenu,
    INSTRUCTOR: instructorMenu,
    STUDENT: studentMenu,
    // Add other roles like DEPARTMENT_HEAD, PROGRAM_OFFICER here
};
