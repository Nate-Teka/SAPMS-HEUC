"use client";

import { Button } from "@/components/ui/button";
import {
  GraduationCap,
  BookOpen,
  FileText,
  FileCheck,
  CirclePlus,
  Save,
  ClipboardMinus,
  CircleMinus,
  Trash,
  Trash2,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { _isVisible } from "ag-grid-community";
import { assessmentService, courseService } from "@/services/api";
import { ApiResponse, Course } from "@/types";
import { Form } from "@/components/ui/form";
import { jwtDecode, JwtPayload } from "jwt-decode";
import { getDecodedToken } from "@/hooks/getDecodedToken";
export default function DepartmentHomePage() {
  const [assessments, setAssessments] = useState<AssessmentFormItem[]>([]);
  const [isVisible, setIsVisible] = useState(true);
  const [course, setCourse] = useState<Course[]>([]);
  const removeDiv = (id: number) => {
    setAssessments((prev) => prev.filter((a) => a.id !== id));
  };
  interface DecodedTokenPayload extends JwtPayload {
    authorities: string[];
    email: string;
    exp: number;
    iat: number;
    id: number;
    sub: string;
  }
  const decodedToken = getDecodedToken<DecodedTokenPayload>();

  type AssessmentFormItem = {
    courseId: number;
    name: string;
    userId: number;
    id: number;
    type: string;
    weight: number;
    maxScore: number;
  };
  const updateAssessment = (
    id: number,
    key: keyof AssessmentFormItem,
    value: any
  ) => {
    setAssessments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, [key]: value } : a))
    );
  };
  //for fethcing course
  useEffect(() => {
    const fetchData = async () => {
      try {
        const page = (await courseService.getAllCourses(
          5
        )) as ApiResponse<Course>;
        const mappedData = (page.content || []).map((item: Course) => ({
          id: item.id,
          title: item.title,
          courseCode: item.courseCode,
          credits: item.credits,
          description: item.description,
          programId: item.programId,
          programName: item.programName,
          departmentId: item.departmentId,
          departmentName: item.departmentName,
          academicSemesterId: item.academicSemesterId,
          academicSemesterName: item.academicSemesterName,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        }));
        setCourse(mappedData as Course[]);
      } catch (error) {
        console.error(error);
      }
    };
    fetchData();
  }, []);
  useEffect(() => {}, [course]);
  const buttonMove = (moved: boolean) => {
    return moved
      ? "position-absolute"
      : "my-4 bg-black border border-gray-400 rounded text-gray-200 hover:bg-[#f7861a] hover:border-[#f7861a] hover:text-black";
  };
  const addAssessment = (containerId: string) => {
    const container = document.getElementById(containerId);
    if (container) {
      container.innerHTML = "";
    }
    if(!decodedToken) {
      console.error("User not authenticated");
      return;
    }
    setAssessments((prev) => [
      ...prev,
      { id: generateId(), type: "", weight: 0, maxScore: 0, userId: decodedToken.id, courseId: Number(selectedCourseId), name: "" },
    ]);
    setIsVisible(false);
  };
  let counter = 0;
  function generateId() {
  counter += 1;
  return Date.now() + counter;
}
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!decodedToken) {
      console.error("User not authenticated");
      return;
    }
    const payload = assessments.map((a) => {
      return {
        ...a,
        weight: a.weight / 100,
      };
      
    });
    console.log(payload[0]);
    console.log(selectedCourseId);
    assessmentService.createAssessment(payload[0]);
  };
  return (
    <>
      <form onSubmit={handleSubmit}>
        <div className="bg-linear-to-br my-4 from-blue-600 to-blue-400 rounded p-4">
          <div className="grid grid-cols-[auto_1fr] gap-4 ">
            <div className="w-12 h-12 bg-blue-600 rounded flex items-center justify-center">
              <GraduationCap />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Course management</h1>
              <h2 className="font-light">Department Head Dahsboard</h2>
            </div>
          </div>
          <p>
            Enter and manage modality plans and base assessment
            structures
          </p>
        </div>
        <div className="p-4">
          <div className="grid grid-rows-[auto_1fr] gap-4">
            <div className="flex items-center gap-2">
              <BookOpen color="#002596" className="text-blue" />
              <h2 className="text-xl">Select Course</h2>
            </div>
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
          </div>
        </div>
        <div className="p-4 grid grid-rows-[auto_1fr] gap-4">
          <div className="flex items-center gap-2">
            <FileText color="#002596" className="text-blue" />
            <h2 className="text-xl">Course Plan Details</h2>
          </div>
          <div>
            <p>
              Assessment description <strong className="text-red-500">*</strong>
            </p>
            <Textarea
              required
              className="my-2 "
              placeholder="Enter the learning objectives for this course..."
            />
            <p className="text-gray-300 text-xs">
              Define what students should be able to achieve upon completion
            </p>
          </div>
        </div>
        <div className="p-4">
          <div className="flex items-center gap-2">
            <FileCheck color="#002596" className="text-blue" />
            <h2 className="text-xl">Base Assessments</h2>
          </div>
          <div className="grid place-items-center gap-2 rounded border border-dashed border-white py-10 m-4">
            <ClipboardMinus className="w-10 h-10 text-gray-300" />
            <p
              className={`${
                isVisible ? "block" : "hidden"
              } text-center text-gray-300`}
            >
              No assessments defined yet
            </p>
            <p
              className={`${
                isVisible ? "block" : "hidden"
              } text-center text-gray-300`}
            >
              Add base assessments to establish the course evaluation structure
            </p>
            <Button
              type="button"
              onClick={() => {
                addAssessment("assessment-container");
                buttonMove(true);
              }}
              className={buttonMove(false)}
            >
              <CirclePlus className="w-4" />
              Add assessment
            </Button>
            <div className="w-full">
              {assessments.map((a) => (
                <div key={a.id} className="flex gap-4 p-4">
                  <Select
                    value={a.type}
                    onValueChange={(val) =>
                      setAssessments((prev) =>
                        prev.map((item) =>
                          item.id === a.id ? { ...item, type: val } : item
                        )
                      )
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select assessment type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="assignment">Assignment</SelectItem>
                        <SelectItem value="project">Project</SelectItem>
                        <SelectItem value="classwork">Class Work</SelectItem>
                        <SelectItem value="test">Test</SelectItem>
                        <SelectItem value="final">Final</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <Input
                    required
                    placeholder="Weight (%)"
                    type="number"
                    min={0}
                    max={100}
                    value={a.weight}
                    onChange={(e) =>
                      updateAssessment(
                        a.id,
                        "weight",
                        Number(e.target.value)
                      )
                    }
                  />
                  <Input
                    required
                    placeholder="Assessment name"
                    type="text"
                    value={a.name}
                    onChange={(e) =>
                      updateAssessment(
                        a.id,
                        "name",
                        String(e.target.value)
                      )
                    }
                  />
                  <Input
                    required
                    placeholder="Maximum marks"
                    min={0}
                    max={100}
                    type="number"
                    value={a.maxScore}
                    onChange={(e) =>
                      updateAssessment(a.id, "maxScore", Number(e.target.value))
                    }
                  />
                  <Button
                    type="reset"
                    onClick={() => {
                      removeDiv(a.id);
                    }}
                    className="bg-n hover:bg-red-300"
                  >
                    <Trash2 color="red" className="w-4 " />
                  </Button>
                </div>
              ))}
              <div
                id="span-total"
                className="bg-black flex w-full justify-between rounded border-2 p-4 my-4 text-white"
              >
                <span>Total weight:</span>
                <span>0.0%</span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-end p-4">
          <div>
            <Button type="submit" className="rounded">
              <Save />
              Publish Course Plan
            </Button>
          </div>
          <div>
            <Button
              type="button"
              className="rounded mx-2 text-black bg-amber-50 hover:bg-gray-200"
            >
              Cancel
            </Button>
          </div>
        </div>
      </form>
    </>
  );
}
function UUID(): number {
  throw new Error("Function not implemented.");
}

