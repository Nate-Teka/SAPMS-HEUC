import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getStudents,
  registerStudent,
  updateStudent,
  deleteStudent,
  bulkImportStudents,
  getDepartments,
  getPrograms,
  getSections,
  getMyCourses,
  getCourseDetail,
  getStudentStats,
  studentApi,
  promoteStudents,
} from "./student.api";
import { RegisterStudentRequest, UpdateStudentRequest, StudentCourse, BatchPromoteRequest } from "./student.types";

export const useGetStudents = (page: number, size: number, search: string) => {
  return useQuery(
    {
      queryKey: ["students", { page, size, search }],
      queryFn: () => getStudents(page, size, search),
      keepPreviousData: true,
    } as any
  );
};

export const usePromoteStudents = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: BatchPromoteRequest) => promoteStudents(data),
    onSuccess: (message) => {
      toast.success("Promotion Successful", { description: message });
      queryClient.invalidateQueries({ queryKey: ["students"] });
      if (onSuccess) onSuccess();
    },
    onError: (error: any) => {
      toast.error("Promotion Failed", {
        description: error.response?.data?.message || "Could not promote students.",
      });
    },
  });
};

export const useGetStudentSchedule = () => {
  return useQuery({
    queryKey: ["student-schedule"],
    queryFn: studentApi.getSchedule,
  });
};

export const useDownloadTranscript = () => {
  return useMutation({
    mutationFn: studentApi.downloadTranscript,
  });
};

export const useGetMyCourses = () => {
  return useQuery({
    queryKey: ["student-courses"],
    queryFn: getMyCourses,
  });
};

export const useGetStudentStats = () => {
  return useQuery({
    queryKey: ["student-stats"],
    queryFn: getStudentStats,
  });
};

export const useGetStudentCourseDetail = (enrollmentId: number) => {
  return useQuery({
    queryKey: ["student-course-detail", enrollmentId],
    queryFn: () => getCourseDetail(enrollmentId),
    enabled: !!enrollmentId,
  });
};

export const useGetDepartments = () => {
  return useQuery({
    queryKey: ["departments"],
    queryFn: getDepartments,
    staleTime: 1000 * 60 * 5, 
  });
};

export const useGetPrograms = () => {
  return useQuery({
    queryKey: ["programs"],
    queryFn: getPrograms,
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetSections = () => {
  return useQuery({
    queryKey: ["sections"],
    queryFn: getSections,
    staleTime: 1000 * 60 * 5,
  });
};

export const useRegisterStudent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: RegisterStudentRequest) => registerStudent(data),
    onSuccess: (data) => {
      toast.success("Student Created", {
        description: `${data.firstName} ${data.lastName} (${data.studentId}) has been registered.`,
      });
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
    onError: (error: any) => {
      toast.error("Failed to Create Student", {
        description:
          error.response?.data?.message ||
          error.response?.data ||
          "An unknown error occurred.",
      });
    },
  });
};

export const useUpdateStudent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateStudentRequest }) =>
      updateStudent(id, data),
    onSuccess: (data) => {
      toast.success("Student Updated", {
        description: `${data.firstName} ${data.lastName}'s record has been updated.`,
      });
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
    onError: (error: any) => {
      toast.error("Failed to Update Student", {
        description:
          error.response?.data?.message ||
          error.response?.data ||
          "An unknown error occurred.",
      });
    },
  });
};

export const useDeleteStudent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteStudent(id),
    onSuccess: () => {
      toast.success("Student Deleted", {
        description: "The student record has been soft-deleted.",
      });
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
    onError: (error: any) => {
      toast.error("Failed to Delete Student", {
        description:
          error.response?.data?.message ||
          error.response?.data ||
          "An unknown error occurred.",
      });
    },
  });
};

export const useGetAcademicHistory = () => {
  return useQuery({
    queryKey: ["student-history"],
    queryFn: studentApi.getAcademicHistory,
  });
};

export const useBulkImportStudents = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => bulkImportStudents(file),
    onSuccess: (data) => {
      toast.success("Bulk Import Complete", {
        description: `Successfully imported ${data.successCount} students. ${data.errorCount} errors.`,
      });
      
      if (data.errorCount > 0) {
        console.warn("Bulk Import Errors:", data.errors);
        toast.warning("Some rows had errors.", {
          description: `Check the console for details on ${data.errorCount} errors.`,
        });
      }
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
    onError: (error: any) => {
      toast.error("Bulk Import Failed", {
        description:
          error.response?.data?.message ||
          error.response?.data ||
          "File upload failed.",
      });
    },
  });
};