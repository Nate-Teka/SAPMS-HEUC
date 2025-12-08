import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { userApi } from "./user.api";
import type {
  UpdateUserRequest,
  UpdateUserPrivilegesRequest,
  CreateUserRequest,
} from "./user.types";
import { toast } from "sonner"

export const useUsers = (page: number, size: number, query: string) => {
  return useQuery({
    queryKey: ["users", page, size, query],
    queryFn: () => userApi.getUsers({ page, size, q: query }),
    placeholderData: (previousData) => previousData,
  });
};

export const useUser = (id: number) => {
  return useQuery({
    queryKey: ["user", id],
    queryFn: () => userApi.getUserById(id),
    enabled: !!id, 
  });
};

// --- FIX: Added optional onSuccessCallback parameter ---
export const useCreateUser = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateUserRequest) => userApi.create(data),
    onSuccess: (user) => {
      toast.success("User created", {
        description: `${user.firstName} ${user.lastName} has been added.`,
      });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      
      // Execute the callback (closes the modal)
      if (onSuccessCallback) {
        onSuccessCallback();
      }
    },
    onError: (error: any) => {
      toast.error("Failed to create user", {
        description: error?.response?.data?.message || "Please try again later.",
      });
    },
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateUserRequest }) =>
      userApi.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};

export const useUpdateUserPrivileges = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: UpdateUserPrivilegesRequest;
    }) => userApi.updateUserPrivileges(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => userApi.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};