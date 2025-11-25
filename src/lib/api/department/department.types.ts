/**
 * Represents a single Course in the catalog
 * (as returned by GET /api/courses/by-department/{id})
 */
export interface Course {
  id: number;
  courseCode: string;
  title: string;
  credits: number;
  yearLevel: number;
  programName?: string; 
  prerequisite?: string; // Added
  description?: string; // Added
}

/**
 * The DTO for the "Add New Course" form
 * (for POST /api/courses) - NOW UPDATED
 */
export interface CreateCourseRequest {
  title: string;
  courseCode: string;
  credits: number;
  programId: number;
  yearLevel: number;
  prerequisite: string; // --- ADDED ---
  description: string; // --- ADDED ---
}

export interface Program {
  id: number;
  name: string;
} 