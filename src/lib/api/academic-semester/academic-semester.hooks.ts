// @src/lib/api/academic-semester/academic-semester.hooks.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { academicSemesterApi } from "./academic-semester.api";
import { AcademicSemesterPayload, AcademicSemester } from "./academic-semester.types";

const ACADEMIC_SEMESTERS_KEY = ["academicSemesters"];

export const useGetAllSemesters = () =>
  useQuery<AcademicSemester[]>({
    queryKey: ACADEMIC_SEMESTERS_KEY,
    queryFn: academicSemesterApi.getAllSemesters,
    staleTime: 5 * 60 * 1000, 
  });

export const useCreateSemester = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: academicSemesterApi.createSemester,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["academicSemesters"] }),
  });
};

export const useUpdateSemester = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: AcademicSemesterPayload }) =>
      academicSemesterApi.updateSemester(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["academicSemesters"] }),
  });
};

export const useSetCurrentSemester = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: academicSemesterApi.setCurrentSemester,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["academicSemesters"] }),
  });
};

export const useDeleteSemester = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: academicSemesterApi.deleteSemester,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["academicSemesters"] }),
  });
};