"use client";

import { AgGridReact } from "ag-grid-react";
import { useCallback, useEffect, useState } from "react";
import type { ColDef } from "ag-grid-community";
import { AllCommunityModule, ModuleRegistry } from "ag-grid-community";
import {
  assessmentScoreService,
  assessmentService,
  courseService,
  scoreService,
  sectionsService,
  userService,
} from "@/services/api";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Assessment, AssessmentScore, Course, Score, Sections } from "@/types";
import { Button } from "@/components/ui/button";
import axios from "axios";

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
  fullName?: string;
  status?: "Active" | "Inactive";
  gender?: string | null;
  rolesDisplay?: string;
};
type ScoreRow = {
  id: number;
  username: string;
  scoreValue: number;
  status: string;
  enrollmentId: number;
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
const colBuilder = {};
const GridComponent = () => {
  const [rowData, setRowData] = useState<any[]>([]);
  const [course, setCourse] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>();
  const [selectedCourseName, setSelectedCourseName] = useState<string>();
  const [selectedSectionId, setSelectedSectionId] = useState<string>("1");
  const [sections, setSections] = useState<Sections[]>([]);
  const [assessmentScore, setAssessmentScore] = useState<AssessmentScore[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [score, setScore] = useState<ScoreRow[]>([]);
  const [columnDefs, setColumnDefs] = useState<ColDef[]>([]);
  const [totalRows, setTotalRows] = useState<number>(0);
  const [refresh, setRefresh] = useState<boolean>(false);
  const [updatedRows, setUpdatedRows] = useState<any[]>([]);

  const handleRefresh = () => {
    setRefresh(!refresh);
    console.log(refresh);
  };
  const payload = {
    enrollmentId: Number,
    assessmentId: Number,
    scoreValue: Number,
  };
  const onCellValueChanged = (params: any) => {
    const assessmentId = Number(params.colDef.field.replace("assessment_", ""));
    const enrollmentId = Number(params.data.enrollmentId);
    const scoreValue = Number(params.newValue);

    if (!assessmentId || !enrollmentId || isNaN(scoreValue)) {
      console.error("Invalid score data", {
        enrollmentId,
        assessmentId,
        scoreValue,
      });
      return;
    }

    const dto = { enrollmentId, assessmentId, scoreValue };

    setUpdatedRows((prev) => {
      const index = prev.findIndex(
        (r) =>
          r.enrollmentId === dto.enrollmentId &&
          r.assessmentId === dto.assessmentId
      );

      if (index >= 0) {
        const copy = [...prev];
        copy[index] = dto;
        return copy;
      }

      return [...prev, dto];
    });
  };

  const handleSubmit = async () => {
    if (!updatedRows.length) return;

    console.log("Updated rows here: ", updatedRows);
    const payload = updatedRows.filter(
      (r) => r.enrollmentId && r.assessmentId && r.scoreValue !== undefined
    );

    await assessmentScoreService.postScores(payload);

    // Clear after successful save
    setUpdatedRows([]);
  };
  useEffect(() => {
    if (!assessmentScore.length) {
      setRowData([]);
      setColumnDefs([]);
      return;
    }

    const baseCols: ColDef[] = [
      { field: "studentFullName", headerName: "Student", sortable: true },
      { field: "enrollmentId", hide: true },
    ];

    const assessmentCols: ColDef[] = Array.from(
      new Map<number, string>(
        assessmentScore.map((s) => [s.assessmentId, s.assessmentName])
      )
    ).map(([id, name]) => ({
      headerName: String(name),
      field: `assessment_${id}`,
      editable: true,
    }));

    setColumnDefs([...baseCols, ...assessmentCols]);

    const rows: any[] = [];
    const students = Array.from(
      new Set(assessmentScore.map((s) => s.studentFullName))
    );

    students.forEach((studentName) => {
      const studentScores = assessmentScore.filter(
        (s) => s.studentFullName === studentName
      );

      const row: any = { studentFullName: studentName };

      studentScores.forEach((s) => {
        row[`assessment_${s.assessmentId}`] = s.scoreValue;
        row["enrollmentId"] = s.enrollmentId;
      });

      rows.push(row);
    });

    setRowData(rows);
  }, [assessmentScore]);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        // note this is a hack the type casting is supposed to be fized later
        const page =
          (await courseService.getCoursesForCurrentInstructor()) as unknown as Course[];
        // console.log("This some ol courses:", page);
        const mappedData = page.map((item: Course) => ({
          id: item.id,
          title: item.title,
        }));
        setCourse(mappedData as Course[]);
      } catch (error) {
        console.error(error);
      }
    };
    fetchCourse();
  }, [refresh]);
  useEffect(() => {
    const fetchSections = async () => {
      try {
        const response = await sectionsService.getSections();
        let sectionsList: Sections[] = [];

        if ("content" in response) {
          sectionsList = response.content;
        } else {
          sectionsList = response as Sections[];
        }

        const mappedData = sectionsList.map((item: Sections) => ({
          id: item.id,
          name: item.name,
          yearLevel: item.yearLevel,
          programId: item.programId,
          programName: item.programName,
        }));

        setSections(mappedData);
      } catch (error) {
        console.error(error);
      }
    };
    fetchSections();
  }, [selectedCourseId]);
  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log(
          "Calling getScores with:",
          selectedSectionId,
          selectedCourseName
        );
        const page = (await assessmentScoreService.getScores(
          Number(selectedSectionId),
          selectedCourseName as string
        )) as ApiResponse<AssessmentScore>;
        console.log("This some ol bs:", page);
        const mappedData = (page.content || []).map(
          (item: AssessmentScore) => ({
            id: item.id,
            enrollmentId: item.enrollmentId,
            assessmentId: item.assessmentId,
            scoreValue: item.scoreValue,
            scoreId: item.scoreId,
            studentId: item.studentId,
            studentFullName: item.studentFullName,
            assessmentName: item.assessmentName,
            overriden: item.overriden ? true : false,
          })
        );
        setAssessmentScore(mappedData);
      } catch (error) {
        console.error(error);
      }
    };
    fetchData();
  }, [refresh]);
  // console.log("Course ID:", selectedCourseId);
  // console.log("Course name:", selectedCourseName);

  return (
    <>
      <div className="grid grid-cols-[0.7fr_0.1fr_0.1fr_0.1fr] gap-4">
        <Select
          value={selectedCourseId} // component expects an ID to track
          onValueChange={(id) => {
            setSelectedCourseId(id);
            const selected = course.find((c) => c.id === Number(id)); // courses = your array
            if (selected) {
              setSelectedCourseName(selected.title); // update name too
            }
          }}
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
        <Select
          value={selectedSectionId}
          onValueChange={setSelectedSectionId}
          required
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Choose a section" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {sections.map((section) => (
                <SelectItem key={section.id} value={section.id.toString()}>
                  {section.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Button onClick={handleRefresh}>Refresh</Button>
        <Button onClick={handleSubmit}>Submit Scores</Button>
      </div>
      <div className="my-8" style={{ height: 500, width: "100%" }}>
        <AgGridReact
          onCellValueChanged={onCellValueChanged}
          rowData={rowData}
          columnDefs={columnDefs}
        />
      </div>
    </>
  );
};

export default GridComponent;
