import { PagedResponse } from "../registrar/registrar.types"; // Assuming this path is correct

// --- NEW ---
// This matches your PrerequisiteRequestDTO.java
export interface PrerequisiteRequest {
  prerequisiteCourseId: number;
  isRequired: boolean;
}

// --- NEW ---
// This matches the PrerequisiteResponseDTO in your CourseService.mapEntityToDto
export interface PrerequisiteResponseDTO {
  id: number;
  prerequisiteCourseId: number;
  prerequisiteCourseCode: string;
  prerequisiteCourseTitle: string;
  isRequired: boolean;
}

// Based on your backend CourseResponseDTO.java (from mapEntityToDto)
export interface Course {
  id: number;
  courseCode: string;
  title: string;
  credits: number;
  yearLevel: number;
  category: string;
  programName?: string;
  description?: string;
  prerequisites: PrerequisiteResponseDTO[]; // <-- This now matches your backend
  createdAt: string; // From mapEntityToDto
  updatedAt: string; // From mapEntityToDto
  programId: number; // Added to match backend entity
}

// Based on your backend CourseRequestDTO.java
export interface CreateCourseRequest {
  title: string;
  courseCode: string;
  credits: number;
  programId: number; 
  yearLevel: number;
  category: "COMMON" | "SUPPORTIVE" | "MAJOR";
  description?: string;
  
  // --- THIS IS THE FIX ---
  // The key is 'prerequisites' (plural) and it's an array of objects
  // This replaces 'prerequisiteCourseIds?: number[]'
  prerequisites: PrerequisiteRequest[];
  // --- END OF FIX ---
}
  
export type PagedCourses = PagedResponse<Course>;