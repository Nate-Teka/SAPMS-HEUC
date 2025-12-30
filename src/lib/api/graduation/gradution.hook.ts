import { useQuery } from "@tanstack/react-query";
import { graduationApi } from "./graduation.api";

export const useGetGraduationStatus = (semesterId?: number) => {
  return useQuery({
    queryKey: ["graduation", "status", semesterId],
    queryFn: () => graduationApi.getStatusSummary(semesterId),
  });
};

export const useGetDepartmentStatus = (semesterId?: number) => {
  return useQuery({
    queryKey: ["graduation", "department-status", semesterId],
    queryFn: () => graduationApi.getDepartmentStatus(semesterId),
  });
};

export const useGetCohorts = (semesterId?: number) => {
  return useQuery({
    queryKey: ["graduation", "cohorts", semesterId],
    queryFn: () => graduationApi.getCohorts(semesterId),
  });
};