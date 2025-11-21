// import { useState } from "react";

// export interface Assessment {
//   id: string;
//   type: string;
//   weight: number;
//   maxPoints: number;
// }

// interface AssessmentManagerProps {
//   onAssessmentsChange: (assessments: Assessment[]) => void;
// }

// const ASSESSMENT_TYPES = [
//   "Midterm Exam",
//   "Final Exam",
//   "Quiz",
//   "Assignment",
//   "Project",
//   "Lab Work",
//   "Presentation",
//   "Participation",
// ];

// export const AssessmentManager = ({ onAssessmentsChange }: AssessmentManagerProps) => {
//   const [assessments, setAssessments] = useState<Assessment[]>([]);
//   const [errors, setErrors] = useState<string[]>([]);

//   const addAssessment = () => {
//     const newAssessment: Assessment = {
//       id: Date.now().toString(),
//       type: "",
//       weight: 0,
//       maxPoints: 100,
//     };
//     const updated = [...assessments, newAssessment];
//     setAssessments(updated);
//     onAssessmentsChange(updated);
//   };

//   const removeAssessment = (id: string) => {
//     const updated = assessments.filter((a) => a.id !== id);
//     setAssessments(updated);
//     onAssessmentsChange(updated);
//     validateAssessments(updated);
//   };

//   const updateAssessment = (id: string, field: keyof Assessment, value: string | number) => {
//     const updated = assessments.map((a) =>
//       a.id === id ? { ...a, [field]: value } : a
//     );
//     setAssessments(updated);
//     onAssessmentsChange(updated);
//     validateAssessments(updated);
//   };

//   const validateAssessments = (assessmentList: Assessment[]) => {
//     const newErrors: string[] = [];

//     // Check if any assessment is missing required fields
//     const hasIncomplete = assessmentList.some(
//       (a) => !a.type || a.weight <= 0 || a.maxPoints <= 0
//     );
//     if (hasIncomplete) {
//       newErrors.push("All assessments must have a type, weight, and positive max points");
//     }

//     // Check if total weight equals 100
//     const totalWeight = assessmentList.reduce((sum, a) => sum + Number(a.weight), 0);
//     if (assessmentList.length > 0 && Math.abs(totalWeight - 100) > 0.01) {
//       newErrors.push(`Total weight must equal 100% (currently ${totalWeight.toFixed(1)}%)`);
//     }

//     setErrors(newErrors);
//   };

//   const totalWeight = assessments.reduce((sum, a) => sum + Number(a.weight), 0);
// }