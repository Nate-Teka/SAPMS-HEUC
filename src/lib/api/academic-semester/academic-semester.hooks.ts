// @src/lib/api/academic-semester/academic-semester.hooks.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { academicSemesterApi } from "./academic-semester.api";
import apiClient from "../client";
import {
  AcademicSemesterPayload,
  AcademicSemester,
  RolloverRequest,
} from "./academic-semester.types";
import React from "react";
import { toast } from "sonner";

const ACADEMIC_SEMESTERS_KEY = ["academicSemesters"];

export const useGetAllSemesters = () =>
  useQuery<AcademicSemester[]>({
    queryKey: ACADEMIC_SEMESTERS_KEY,
    queryFn: academicSemesterApi.getAllSemesters,
    staleTime: 5 * 60 * 1000,
  });

export const useGetCurrentSemester = () => {
  const { data: semesters, ...rest } = useGetAllSemesters();

  const currentSemester = React.useMemo(() => {
    if (!semesters) return undefined;

    // FIX: Check both properties to be safe against JSON serialization differences
    // @ts-ignore - Ignore TS error here to allow checking both potential property names
    return semesters.find((s) => s.isCurrent === true || s.current === true);
  }, [semesters]);

  return {
    data: semesters,
    currentSemester,
    currentSemesterId: currentSemester?.id,
    ...rest,
  };
};

export const useCreateSemester = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: academicSemesterApi.createSemester,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["academicSemesters"] }),
  });
};

export const useUpdateSemester = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: AcademicSemesterPayload;
    }) => academicSemesterApi.updateSemester(id, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["academicSemesters"] }),
  });
};

// I dont know why but the old code didnt refresh the current semester UI so i addede this as a fix
export const useSetCurrentSemester = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: academicSemesterApi.setCurrentSemester,
    onSuccess: (_, semesterId) => {
      queryClient.setQueryData(["academicSemesters"], (old: any) => {
        if (!old) return old;

        return old.map((s: any) => ({
          ...s,
          isCurrent: s.id === semesterId,
        }));
      });
    },
  });
};

export const useDeleteSemester = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: academicSemesterApi.deleteSemester,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["academicSemesters"] }),
  });
};

export const useRolloverSemester = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: RolloverRequest) => {
      await apiClient.post("/api/academic-semesters/rollover", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["semesters"] });
      toast.success("Courses rolled over successfully!");
    },
    onError: (error) => {
      toast.error("Failed to rollover courses. Check server logs.");
    },
  });
};
