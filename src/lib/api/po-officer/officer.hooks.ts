import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { InstructorClass } from "./officer.type";
import { programOfficerApi } from "./officer.api";

export const useGetTodaysClasses = () => {
  return useQuery<InstructorClass[]>({
    queryKey: ["todays-classes"],
    queryFn: programOfficerApi.getTodaysClasses,
  });
};

export const useMarkInstructor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: programOfficerApi.markInstructor,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todays-classes"] });
    },
  });
};