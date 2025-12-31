// src/lib/api/config.ts
const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080", 

  ENDPOINTS: {
    ACADEMIC_SEMESTERS: "/api/academic-semesters",
    ASSESSMENTS: "/api/assessments",
    AUTH: "/api/auth",
    AUDIT_LOGS: "/api/admin/audit-logs",
    LOGIN_HISTORY: "/api/admin/login-history",
    CLASS_SESSIONS: "/api/class-sessions",
    COURSES: "/api/courses",
    COURSE_OFFERINGS: "/api/course-offerings",
    DEPARTMENTS: "/api/departments",
    ENROLLMENTS: "/api/enrollments",
    GRADEBOOK: "/api/gradebook",
    INSTRUCTOR: "/api/instructor", 
    PREREQUISITES: "/api/prerequisites",
    PROGRAMS: "/api/programs",
    SCHEDULE: "/api/schedule",
    SCORES: "/api/scores",
    PERFORMANCE: "/api/performance",
    STUDENTS: "/api/students",
    SECTIONS: "/api/sections",
    USERS: "/api/users",
    ROOMS: "/api/rooms",
    PROGRAMOFFICER: "/api/program-officer",
    REGISTRAR: "/api/registrar",
    GRADUATION: "/api/graduation",
  },

  HEADERS: {
    "Content-Type": "application/json",
  },

  TIMEOUT: 30000,
};

export default API_CONFIG;