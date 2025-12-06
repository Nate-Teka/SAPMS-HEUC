"use client";

import { AgGridReact } from "ag-grid-react";
import { useCallback, useEffect, useState } from "react";
import type { ColDef } from "ag-grid-community";
import { AllCommunityModule, ModuleRegistry } from "ag-grid-community";
import { assessmentService, courseService, userService } from "@/services/api";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Assessment, Course } from "@/types";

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
  const [course, setCourse] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("1");
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [columnDefs, setColumnDefs] = useState<ColDef[]>([]);
  useEffect(() => {
    if (!assessments.length) return;

    const baseCols: ColDef[] = [
      { field: "fullName", headerName: "Student" },
    ];

    const assessmentCols: ColDef[] = assessments.map((a) => ({
      headerName: a.name,
      editable: true,
      valueSetter: (params) => {
        params.data[a.name] = params.newValue;
        return true;
      },
    }));

    setColumnDefs([...baseCols, ...assessmentCols]);
  }, [assessments]);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const page = (await courseService.getAllCourses(
          5
        )) as ApiResponse<Course>;
        const mappedData = (page.content || []).map((item: Course) => ({
          id: item.id,
          title: item.title,
        }));
        setCourse(mappedData as Course[]);
      } catch (error) {
        console.error(error);
      }
    };
    fetchData();
  }, []);
  useEffect(() => {
    const fetchAssessments = async () => {
      try {
        const page = (await assessmentService.getMyStudentsAssessments(
          Number(selectedCourseId)
        )) as ApiResponse<Assessment>;
        const mappedData = (page.content || []).map((item: Assessment) => ({
          courseId: item.courseId,
          name: item.name,
          type: item.type,
          maxScore: item.maxScore,
          weight: item.weight,
          dueDate: item.dueDate,
          description: item.description,
        }));
        setAssessments(mappedData as Assessment[]);
      } catch (error) {
        console.error(error);
      }
    };
    fetchAssessments();
  }, []);

  console.log("Assessments:", assessments);
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const page = (await userService.getAllStudents(
          "STUDENT"
        )) as ApiResponse<ApiUser>;
        console.log("On some users shit", page);
        const mappedData = (page.content || []).map((u: ApiUser) => ({
          id: u.id,
          username: u.username,
          fullName: [u.firstName, u.middleName, u.lastName]
            .filter(Boolean)
            .join(" "),
          status: u.deleted ? "Inactive" : "Active",
        }));
        setRowData(mappedData as User[]);
        setTotalRows(page.totalElements ?? mappedData.length);
      } catch (err) {
        console.error("User fetch error", err);
        setRowData([]);
      }
    };
    fetchUsers();
  }, []);
  console.log("Selected course id", selectedCourseId);
  return (
    <>
      <Select
        value={selectedCourseId}
        onValueChange={setSelectedCourseId}
        required
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Choose a course to manage" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {course.map((course) => (
              <SelectItem key={course.id} value={course.id.toString()}>
                {course.title}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <div className="my-8" style={{ height: 500, width: "100%" }}>
        <AgGridReact rowData={rowData} columnDefs={columnDefs} />
      </div>
    </>
  );
};

export default GridComponent;

function setTotalRows(arg0: any) {
  return undefined;
}
