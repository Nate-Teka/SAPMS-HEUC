// src/components/user-management/types.ts
export type UserStatus = "Active" | "Inactive" | "Suspended";
export type UserRole =
  | "Admin"
  | "User"
  | "Manager"
  | "Viewer"
  | "Project Manager"
  | "UX Designer"
  | "Front-End Developer"
  | "Product Owner"
  | "Business Analyst"
  | "Data Analyst"
  | "Marketing Specialist"
  | "Software Engineer"
  | "Security Analyst"
  | "DevOps Engineer"
  | "System Architect";

export interface User {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone?: string;
  gender?: string;
  roles: UserRole[];
  status: UserStatus;
  auth2FA: "Enabled" | "Disabled";
  createdAt: string;
  lastLogin?: string;
  avatarUrl?: string;
}

export interface ColumnDef<T> {
  accessorKey: keyof T | string;
  header: string | ((props: any) => React.ReactNode);
  cell?: (props: any) => React.ReactNode;
  enableSorting?: boolean;
  enableHiding?: boolean;
}