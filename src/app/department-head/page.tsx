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
import { courseService } from "@/services/api";
import { ApiResponse, Course } from "@/types";
import { Form } from "@/components/ui/form";
export default function HomePage() {
  const [assessments, setAssessments] = useState<AssessmentFormItem[]>([]);
  const [isVisible, setIsVisible] = useState(true);
  const [course, setCourse] = useState<Course[]>([]);
  const removeDiv = (id: number) => {
    setAssessments((prev) => prev.filter((a) => a.id !== id));
  };
  type AssessmentFormItem = {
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
  useEffect(() => {
    console.log("Updated:", course);
  }, [course]);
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
    setAssessments((prev) => [
      ...prev,
      { id: Date.now(), type: "", weight: 0, maxScore: 0 },
    ]);
    setIsVisible(false);
  };
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [maxScore, setMaxScore] = useState<number | "">("");
  const [weight, setWeight] = useState<number | "">("");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      courseId: Number(selectedCourseId),
      name,
      type,
      maxScore: Number(maxScore),
      weight: Number(weight),
      dueDate: new Date(dueDate).toISOString(),
      description,
    };

    // send `payload` to your API
  };
  console.log(selectedCourseId);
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
            Enter and manage approved course plans and base assessment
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
            <p>Course objectives *</p>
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
                    onValueChange={(v) => updateAssessment(a.id, "type", v)}
                    required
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
                    onChange={(e) =>
                      updateAssessment(a.id, "weight", Number(e.target.value))
                    }
                  />
                  <Input
                    required
                    placeholder="Maximum marks"
                    min={0}
                    max={100}
                    type="number"
                    onChange={(e) =>
                      updateAssessment(a.id, "weight", Number(e.target.value))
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
            <Button className="rounded mx-2 text-black bg-amber-50 hover:bg-gray-200">
              Cancel
            </Button>
          </div>
        </div>
      </form>
    </>
  );
}
