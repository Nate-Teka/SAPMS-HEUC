"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "ag-grid-react";
import Papa from "papaparse";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { userService } from "@/services/api";
import type { ColDef, GridApi, GridReadyEvent } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

type Student = {
  id?: number;
  studentId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  gender?: string;
  phoneNumber?: string;
};

export default function StudentBulkImportTable() {
  const gridApiRef = useRef<GridApi | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const columnDefs = useMemo<ColDef<Student>[]>(
    () => [
      { headerName: "Student ID", field: "studentId", flex: 1 },
      { headerName: "First Name", field: "firstName", flex: 1 },
      { headerName: "Middle Name", field: "middleName", flex: 1 },
      { headerName: "Last Name", field: "lastName", flex: 1 },
      { headerName: "Email", field: "email", flex: 1.5 },
      { headerName: "Gender", field: "gender", flex: 1 },
      { headerName: "Phone Number", field: "phoneNumber", flex: 1 },
    ],
    []
  );

  const defaultColDef = useMemo<ColDef>(
    () => ({
      sortable: true,
      resizable: true,
      filter: true,
      floatingFilter: true,
    }),
    []
  );

  const onGridReady = (params: GridReadyEvent) => {
    gridApiRef.current = params.api;
    params.api.sizeColumnsToFit?.();
  };

  // Handle CSV upload
  const handleCsvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,

      complete: (result: { data: Student[] }) => {
        const parsed = result.data as Student[];
        setStudents(parsed);
      },
      error: (err: { message: string }) => {
        alert("Error parsing CSV: " + err.message);
      },
    });
  };

  // Send to backend
  const handleImport = async () => {
    if (!students.length) {
      alert("No students loaded from CSV.");
      return;
    }

    if (!confirm(`Import ${students.length} students?`)) return;

    try {
      setLoading(true);
      await userService.bulkAddStudents(students); // <-- implement this endpoint
      alert("Students imported successfully!");
      setStudents([]);
      setFileName(null);
    } catch (e) {
      console.error(e);
      alert("Failed to import students.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-4">
        <label className="cursor-pointer px-3 py-2 border rounded bg-black hover:bg-gray-100">
          Select CSV File
          <input
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleCsvUpload}
          />
        </label>

        {fileName && (
          <span className="text-sm text-muted-foreground">{fileName}</span>
        )}

        <Button
          onClick={handleImport}
          disabled={loading || students.length === 0}
          className="bg-blue-600 text-white"
        >
          {loading ? "Importing..." : "Import Students"}
        </Button>

        <Button
          variant="destructive"
          onClick={() => setStudents([])}
          disabled={!students.length}
        >
          Clear
        </Button>
      </div>

      {/* AG Grid */}
      <div className="ag-theme-alpine w-full" style={{ height: 520 }}>
        <AgGridReact
          onGridReady={onGridReady}
          rowData={students}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          pagination
          paginationPageSize={20}
        />
      </div>
    </div>
  );
}
