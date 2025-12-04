// Based on your ProgramResponseDTO.java
export interface Program {
  id: number; // Java Long
  name: string;
  code: string;
  totalCreditRequired: number; // Java Integer
  description?: string;
  
  // Nested info from the DTO
  departmentId: number; // Java Long
  departmentName: string;

  createdAt: string; // Java LocalDateTime
  updatedAt: string; // Java LocalDateTime
}

// Based on your ProgramRequestDTO.java
export interface ProgramRequest {
  name: string;
  code: string;
  departmentId: number; // Java Long
  totalCreditRequired: number; // Java Integer
  description?: string;
}