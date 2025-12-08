// /config/menu/menuConfig.ts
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
  CalendarCheck,
}
  from "lucide-react"

// System Admin Menu Items (UPDATED)
export const systemAdminMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/admin" },
  {
    title: "Administration",
    icon: "Users",
    items: [
      { title: "User Management", url: "/admin/users" },
      { title: "System Settings", url: "/admin/test" },
      { title: "Role & Permissions", url: "/admin/roles" },
    ],
  },
  {
    title: "Department Management",
    icon: "Building2", // 🏢 clear icon for departments
    items: [
      { title: "Create Department", url: "/admin/departments/create" }, // UI for POST /api/departments
      { title: "Manage Departments", url: "/admin/departments" },       // List, edit, delete departments
    ],
  },
    {
    title: "Program Management",
    icon: "Briefcase", 
    items: [
      { title: "Manage Programs", url: "/admin/programs" },
    ],
  },
  {
    title: "Security",
    icon: "Shield",
    items: [
      { title: "Audit Logs", url: "/admin/security/audit-logs" },
      { title: "Login History", url: "/admin/security/login-history" },
    ],
  },
  {
    title: "Data Management",
    icon: "Database",
    items: [
      { title: "Data Import", url: "/admin/data/import" },
      { title: "Data Export", url: "/admin/data/export" },
    ],
  },
  {
    title: "Notifications",
    icon: "Bell",
    items: [
      { title: "System Notifications", url: "/admin/notifications/system" },
      { title: "Email Templates", url: "/admin/notifications/email-templates" },
    ],
  },
]

// --- ✅ REGISTRAR MENU (UPDATED) ---
// Based on the APIs for Enrollment and Excel Import
export const registrarMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/registrar" },
  {
    title: "Student Management",
    icon: "Users", // For managing people
    items: [
      { title: "Student Roster", url: "/registrar/students" }, // View/add/edit students
      { title: "Enroll Student", url: "/registrar/enroll" }, // UI for API: POST /api/enrollments/registrar
    ],
  },
  {
    title: "Section Management",
    icon: "Layers", // For "offerings"
    items: [
      { title: "Section Roster", url: "/registrar/sections" }, // View/add/edit students
    ],
  },
  {
    title: "Academic Scheduling",
    icon: "Layers", // For "offerings"
    items: [
      { title: "Course Schedule", url: "/registrar/schedule" }, // View all created CourseOfferings
      { title: "Academic Semester", url: "/registrar/semesters" }, // UI for API: POST /api/course-offerings/import
    ],
  },
];

// --- ✅ INSTRUCTOR MENU (UPDATED) ---
// Based on the APIs for Gradebook and Assessments
export const instructorMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/instructor" },
  {
    title: "Course Management",
    icon: "BookOpen", // Matches your file tree
    items: [
      
      { title: "My Courses", url: "/instructor/courses" }, // Page to list their assigned classes
      { title: "My Gradebooks", url: "/instructor/gradebook" }, // Page for API: GET /api/gradebook/offering/{id}
      { title: "Manage Assessments", url: "/instructor/assessments" }, // UI for API: POST /api/assessments
      { title: "Modality builder", url: "/instructor/modality-builder" },
      { title: "Assessment score", url: "/instructor/assessment-score" },
    ],
  },
];

// --- ✅ STUDENT MENU (UPDATED) ---
// Based on the APIs for viewing grades
export const studentMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/student" },
  {
    title: "My Academics",
    icon: "GraduationCap",
    items: [
      { title: "My Grades", url: "/student/grades" }, // UI for API: GET /api/scores/my-scores/{courseId}
      { title: "My Attendance", url: "/student/attendance" }, // (For our next feature)
    ],
  },
];

// --- DEPARTMENT HEAD MENU (EXAMPLE) ---
// This role acts like an admin but for one department
export const departmentHeadMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/department-head" },
  {
    title: "Course Management",
    icon: "BookOpen",
    items: [
      { title: "Manage Programs", url: "/department-head/programs" },
    { title: "Manage Courses", url: "/department-head/course-management" }, 
    { title: "Manage Assessments", url: "/department-head/assessments" },
    { title: "Course Offering", url: "/department-head/course-offering" }, 
   ],
  },
  {
    title: "Faculty",
    icon: "Users",
    items: [
      { title: "Instructors", url: "/department-head/faculty" },
    ],
  },
  {
    title: "Reporting",
    icon: "ChartBar",
    items: [
      { title: "Student Performance", url: "/department-head/reports/performance" },
    ],
  },
];

export const programOfficerMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/program-officer" },
  {
    title: "Scheduling",
    icon: "CalendarCheck",
    items: [
      { title: "Schedule Manager", url: "/program-officer/scheduler" }, 
    ],
  },
  {
    title: "Room Management",
    icon: "BookOpen",
    items: [
      { title: "Rooms", url: "/program-officer/room-management" },
    ],
  },
  {
    title: "Reporting",
    icon: "FileText",
    items: [
      { title: "Schedule Conflicts", url: "/program-officer/reports/conflicts" },
    ],
  },
];