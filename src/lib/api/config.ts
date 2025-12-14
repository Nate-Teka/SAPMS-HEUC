// src/lib/api/config.ts
const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080", // Removed trailing slash for safety

  ENDPOINTS: {
    ACADEMIC_SEMESTERS: "/api/academic-semesters",
    ASSESSMENTS: "/api/assessments",
    AUTH: "/api/auth",
    AUDIT_LOGS: "/api/admin/audit-logs",
    CLASS_SESSIONS: "/api/class-sessions",
    COURSES: "/api/courses",
    COURSE_OFFERINGS: "/api/course-offerings",
    DEPARTMENTS: "/api/departments",
    ENROLLMENTS: "/api/enrollments",
    GRADEBOOK: "/api/gradebook",
    INSTRUCTOR: "/api/instructor", // <--- ADD THIS LINE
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
  },

  HEADERS: {
    "Content-Type": "application/json",
  },

  TIMEOUT: 30000,
};

export default API_CONFIG;