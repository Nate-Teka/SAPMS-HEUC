"use client";

import { AgGridReact } from 'ag-grid-react';
import { useCallback, useEffect, useState } from "react";
import type { ColDef } from "ag-grid-community";
import { AllCommunityModule, ModuleRegistry } from "ag-grid-community";
import { userService } from '@/services/api';


ModuleRegistry.registerModules([AllCommunityModule]);
export interface ApiResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
type User = {
  id: number;
  username: string;
  email: string;
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
  phoneNumber?: string | null;
  profilePictureUrl?: string | null;
  createdAt?: string | null;
  roles?: Role[];
  deleted?: boolean;
  fullName?: string; // Computed
  status?: "Active" | "Inactive"; // Computed
  gender?: string | null;
  rolesDisplay?: string;
};
type Role = { id: number; name: string };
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
const GridComponent = () => {
  const [rowData, setRowData] = useState<any[]>([]);

  const [columnDefs, setColumnDefs] = useState<ColDef[]>([
    { field: "Student" },
    { field: "Student ID" },
    { field: "Quiz 1" },
    { field: "Midterm Exam" },
    { field: "Project" },
    { field: "Final Exam" },
    { field: "Total" },
  ]);
  
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const page = (await userService.getAllUsers()) as ApiResponse<ApiUser>;
      const mappedData = (page.content || []).map((u: ApiUser) => ({
        id: u.id,
        username: u.username,
        email: u.email,
        firstName: u.firstName,
        middleName: u.middleName,
        lastName: u.lastName,
        phoneNumber: u.phoneNumber,
        profilePictureUrl: u.profilePictureUrl,
        createdAt: u.createdAt,
        roles: u.roles || [],
        deleted: u.deleted,
        fullName: [u.firstName, u.middleName, u.lastName]
          .filter(Boolean)
          .join(" "),
        status: u.deleted ? "Inactive" : "Active",
        gender: u.gender || "",
        rolesDisplay: (u.roles || []).map((r) => r.name).join(", "),
      })
    );

      console.log("UserTable mappedData:", mappedData);

      setRowData(mappedData as User[]);
      setTotalRows(page.totalElements ?? mappedData.length);
    } catch (err) {
      console.error("User fetch error", err);
      setRowData([]);
      setTotalRows(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);


  return (
    <div style={{ width: "100%", height: "100vh" }}>
      <AgGridReact rowData={rowData} columnDefs={columnDefs} />
    </div>
  );
};

export default GridComponent;
function setLoading(arg0: boolean) {
    throw new Error('Function not implemented.');
}

function setTotalRows(arg0: any) {
    throw new Error('Function not implemented.');
}

