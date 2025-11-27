"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Loader2, UserPlus } from "lucide-react";
import {
  Combobox,
  ComboboxItem,
} from "@/components/ui/combobox"; 
import {
  useSearchStudents,
  useSearchCourseOfferings,
  useEnrollStudent,
} from "@/lib/api/registrar/registrar.hooks";
import { useDebounce } from "@/hooks/useDebounce"; // <-- FIXED IMPORT PATH
import { toast } from "sonner"; // <-- Make sure sonner is imported

const MOCK_SEMESTERS = [
  { id: 1, name: "Sem 2" },
  { id: 2, name: "2025-2026 Semester 1" },
];
// ---------------------------------------------------------------

export default function EnrollStudentPage() {
  
  // --- FIX #2: Default to the first item (id: 1, name: "Sem 2") ---
  const [selectedSemester, setSelectedSemester] = useState<number>(
    MOCK_SEMESTERS[0].id
  );
  // -------------------------------------------------------------

  // --- Student Search State ---
  const [studentQuery, setStudentQuery] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(""); // Holds the student.id
  const debouncedStudentQuery = useDebounce(studentQuery, 300);
  const {
    data: studentResults,
    isLoading: isStudentLoading,
  } = useSearchStudents(debouncedStudentQuery);

  // --- Course Offering Search State ---
  const [offeringQuery, setOfferingQuery] = useState("");
  const [selectedOffering, setSelectedOffering] = useState(""); // Holds the courseOffering.id
  const debouncedOfferingQuery = useDebounce(offeringQuery, 300);
  const {
    data: offeringResults,
    isLoading: isOfferingLoading,
  } = useSearchCourseOfferings(selectedSemester, debouncedOfferingQuery);

  // --- API Mutation Hook ---
  const { mutate: enrollStudent, isPending: isEnrolling } = useEnrollStudent();

  
  // --- FIX #3: Use firstName and lastName for the label ---
  const studentItems: ComboboxItem[] =
    studentResults?.map((student) => {
      const displayName =
        (student as any).firstName
          ? `${(student as any).firstName} ${(student as any).lastName ?? ""}`.trim()
          : ((student as any).name ?? (student as any).fullName ?? "");
      return {
        value: student.id.toString(),
        label: `${displayName} (${student.studentId})`,
      };
    }) || [];
  // --------------------------------------------------------

  const offeringItems: ComboboxItem[] =
    offeringResults?.map((offering) => ({
      value: offering.id.toString(),
      label: `${offering.courseName} - ${offering.sectionName} (${offering.instructorName})`,
    })) || [];

  // --- Form Submission ---
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedStudent || !selectedOffering) {
      toast.error("Missing selection", { // Using sonner
        description: "Please select both a student and a course offering."
      });
      return;
    }

    enrollStudent({
      studentId: Number(selectedStudent),
      courseOfferingId: Number(selectedOffering),
    }, {
      onSuccess: () => {
        // Reset the form
        setSelectedStudent("");
        setSelectedOffering("");
        setStudentQuery("");
        setOfferingQuery("");
      }
    });
  };

  const isFormValid = !!selectedStudent && !!selectedOffering && !isEnrolling;

  return (
    <div className="flex-1 flex items-center justify-center p-4 md:p-8">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold tracking-tight">
            Enroll Student in Course
          </CardTitle>
          <CardDescription>
            Search for a student and the course offering to enroll them in.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* TODO: Replace this with a real Shadcn <Select> component */}
            <div className="text-sm text-center text-muted-foreground">
              Enrolling for Semester: <strong>{MOCK_SEMESTERS.find(s => s.id === selectedSemester)?.name}</strong>
            </div>

            {/* Student Combobox */}
            <div className="space-y-2">
              <Label htmlFor="student-search">Search Student</Label>
              <Combobox
                items={studentItems}
                value={selectedStudent}
                onSelect={setSelectedStudent}
                onSearch={setStudentQuery}
                placeholder="Search by name or ID..."
                triggerPlaceholder="Select a student"
                isLoading={isStudentLoading}
              />
            </div>

            {/* Course Offering Combobox */}
            <div className="space-y-2">
              <Label htmlFor="course-search">Search Course Offering</Label>
              <Combobox
                items={offeringItems}
                value={selectedOffering}
                onSelect={setSelectedOffering}
                onSearch={setOfferingQuery}
                placeholder="Search by course name or section..."
                triggerPlaceholder="Select a course offering"
                isLoading={isOfferingLoading}
                disabled={!selectedSemester} // Disable if no semester is chosen
              />
            </div>

            <Button type="submit" disabled={!isFormValid} className="w-full">
              {isEnrolling ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="mr-2 h-4 w-4" />
              )}
              {isEnrolling ? "Enrolling..." : "Enroll Student"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}