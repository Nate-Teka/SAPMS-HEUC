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
  ClipboardCheck,
  TrendingUp,
  FileBarChart,
  CalendarDays,
  
} from "lucide-react";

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
    icon: "Building2", 
    items: [
      { title: "Create Department", url: "/admin/departments/create" }, 
      { title: "Manage Departments", url: "/admin/departments" }, 
    ],
  },
  {
    title: "Program Management",
    icon: "Briefcase",
    items: [{ title: "Manage Programs", url: "/admin/programs" }],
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
      { title: "Data Backup", url: "/admin/data/backup" },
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
];

export const registrarMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/registrar" },
  {
    title: "Student Management",
    icon: "Users", 
    items: [
      { title: "Student Roster", url: "/registrar/students" }, 
      { title: "Enroll Student", url: "/registrar/enroll" }, 
    ],
  },
  {
    title: "Section Management",
    icon: "Layers", 
    items: [
      { title: "Section Roster", url: "/registrar/sections" },
    ],
  },
  {
    title: "Academic Setup",
    icon: "Layers", 
    items: [
      { title: "Grading Scale", url: "/registrar/grading-scales" }, 
      { title: "Academic Semester", url: "/registrar/semesters" }, 
    ],
  },
];

export const instructorMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/instructor" },
  {
    title: "My Classes",
    icon: "BookOpen",
    items: [
      { title: "Active Courses", url: "/instructor/courses" }, 
      { title: "Course History", url: "/instructor/courses/history" }, 
    ],
  },
  {
    title: "Classroom Tools",
    icon: "ClipboardList",
    items: [
      { title: "Attendance Tracker", url: "/instructor/attendance" },
      { title: "Assessments", url: "/instructor/modality-builder" },
    ],
  },
  {
    title: "Schedule",
    icon: "CalendarDays",
    items: [{ title: "My Schedule", url: "/instructor/schedule" }],
  },
];

export const studentMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/student" },
  {
    title: "My Academics",
    icon: "GraduationCap",
    items: [
      { title: "My Grades", url: "/student/grades" },
      { title: "My Attendance", url: "/student/attendance" },
      { title: "Academic History", url: "/student/history" },
    ],
  },
];

export const VPMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/vice-president" },
  { title: "Department GPA's", icon: "FileBarChart", url: "/vice-president/department-gpas" },
  { title: "Graduating Students", icon: "GraduationCap", url: "/vice-president/graduating-students" },
  { title: "Student Retention", icon: "TrendingUp", url: "/vice-president/student-retention" },
  { title: "Instructor Attendance", icon: "ClipboardCheck", url: "/vice-president/instructor-attendance" },
];

export const departmentHeadMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/department-head" },
  {
    title: "Course Management",
    icon: "BookOpen",
    items: [
      { title: "Manage Programs", url: "/department-head/programs" },
      { title: "Manage Courses", url: "/department-head/course-management" },
      { title: "Course Offering", url: "/department-head/course-offering" },
    ],
  },
  {
    title: "Faculty",
    icon: "Users",
    items: [{ title: "Instructors", url: "/department-head/faculty" }],
  },
  {
    title: "Reporting",
    icon: "ChartBar",
    items: [
      {
        title: "Student Performance",
        url: "/department-head/studentperformance",
      },
      { title: "Attendance Reports", url: "/department-head/reports/attendance" },
    ],
  },
  {
    title: "Requests",
    icon: "ClipboardList", 
    url: "/department-head/requests",
  },
  {
    title: "My Department",
    icon: "Building2", 
    url: "/department-head/my-department",
  },
];

export const programOfficerMenuItems = [
  { title: "Dashboard", icon: "LayoutDashboard", url: "/program-officer" },
  {
    title: "Scheduling",
    icon: "CalendarCheck",
    items: [{ title: "Schedule Manager", url: "/program-officer/scheduler" }],
  },
  {
    title: "Room Management",
    icon: "BookOpen",
    items: [{ title: "Rooms", url: "/program-officer/room-management" }],
  },
  {
    title: "Instructors Attendance",
    icon: "FileText",
    items: [{ title: "Attendance", url: "/program-officer/attendance" }],
  },
];
