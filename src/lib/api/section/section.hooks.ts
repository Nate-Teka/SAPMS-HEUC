import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { sectionApi } from "./section.api";
import { SectionRequest, UpdateSectionRequest } from "./section.types";

const SECTION_KEY = ["sections"];

export const useGetSections = () =>
  useQuery({
    queryKey: SECTION_KEY,
    queryFn: sectionApi.list,
    staleTime: 5 * 60 * 1000,
  });

export const useGetSection = (id?: number) =>
  useQuery({
    queryKey: [...SECTION_KEY, id],
    queryFn: () => sectionApi.getById(id!),
    enabled: !!id,
  });

export const useCreateSection = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: SectionRequest) => sectionApi.create(data),
    onSuccess: (section) => {
      toast.success("Section created", { description: section.name });
      queryClient.invalidateQueries({ queryKey: SECTION_KEY });
    },
  });
};

export const useUpdateSection = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateSectionRequest }) =>
      sectionApi.update(id, data),
    onSuccess: (section) => {
      toast.success("Section updated", { description: section.name });
      queryClient.invalidateQueries({ queryKey: SECTION_KEY });
    },
  });
};

export const useDeleteSection = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => sectionApi.remove(id),
    onSuccess: () => {
      toast.success("Section deleted");
      queryClient.invalidateQueries({ queryKey: SECTION_KEY });
    },
  });
};