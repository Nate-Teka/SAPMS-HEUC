export interface ApiUser {
  id: number;
  studentId: string | null;
  username: string;
  email: string;
  firstName: string;
  middleName: string;
  lastName: string;
  gender: string;
  phoneNumber: string | null;
  profilePictureUrl: string | null;
  programId: string | null;
  departmentId: string | null;
  yearLevel: string | null;
  enrollmentDate: string | null;
  status: string | null;
  createdAt: string;
  updatedAt: string | null;
  roles: Array<{ id: number; name: string }>;
  errorMessage: string | null;
  deleted: boolean;
}

export interface ApiResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface CreateUserRequest {
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  roles: number[]; 
}


export interface UpdateUserRequest {
  firstName?: string;
  middleName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  gender?: string;
  roleIds: string[];
}

export interface UpdateUserPrivilegesRequest {
  roleIds: string[];
}
