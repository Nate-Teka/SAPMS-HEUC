import { useQuery, useMutation } from "@tanstack/react-query";
import { roleApi } from "./role.api";

export const useRoles = () => {
  return useQuery({
    queryKey: ["roles"],
    queryFn: () => roleApi.getRoles(),
  });
};

export const useCreateRole = () =>
  useMutation({
    mutationFn: (name: string) => roleApi.createRole(name),
  });

export const useDeleteRole = () =>
  useMutation({
    mutationFn: (id: number) => roleApi.deleteRole(id),
  });