export interface Instructor {
  id: number;
  userId: number;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  departmentName?: string;
}

export interface AssignStaffRequest {
  userId: number; 
}