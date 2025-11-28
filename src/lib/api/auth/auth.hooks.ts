// src/lib/api/auth/auth.hooks.ts
import {
  useMutation,
  useQuery,
  useQueryClient, 
} from "@tanstack/react-query";
import { useRouter } from "next/navigation"; 
import { authApi } from "./auth.api";
import { tokenService } from "../token.service";
import { AuthToken, LoginRequest, LoginResponse } from "./auth.types";

export const useLogin = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (credentials: LoginRequest) => {
      return authApi.login(credentials.username, credentials.password);
    },
    onSuccess: (data: LoginResponse) => {
      tokenService.saveToken(data.token);
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      router.push("/dashboard");
    },
    onError: (error:unknown) => {
      console.error("Login failed", error);
    },
  });
};

export const useCurrentUser = () => {
  let token: string | null = null;
  if (typeof window !== "undefined") {
    token = tokenService.getToken();
  }

  return useQuery({
    queryKey: ["currentUser"],
    queryFn: () => authApi.getCurrentUser(),
    enabled: !!token, 
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: false,
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient(); 
  const router = useRouter(); 

  return useMutation({
    mutationFn: async () => {
      tokenService.clearToken(); 
    },
    onSuccess: () => {
      queryClient.clear();
      router.push("/login");
    },
  });
};