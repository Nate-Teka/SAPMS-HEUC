// src/lib/api/auth/auth.hooks.ts
import {
  useMutation,
  useQuery,
  useQueryClient, 
} from "@tanstack/react-query";
import { useRouter } from "next/navigation"; 
import { authApi } from "./auth.api";
import { tokenService } from "../token.service";
import { AuthProfile, AuthToken, LoginRequest, LoginResponse, ForgotPasswordRequest, ResetPasswordRequest, UserProfileUpdateRequest, ChangePasswordRequest } from "./auth.types";

export const useLogin = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (credentials: LoginRequest) => {
      return authApi.login(credentials.email, credentials.password);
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
  const token = typeof window !== "undefined" ? tokenService.getToken() : null;

  return useQuery<AuthProfile>({
    queryKey: ["currentUser"],
    queryFn: () => authApi.getCurrentUser(),
    enabled: !!token,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: false,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    
    mutationFn: (data: UserProfileUpdateRequest) => authApi.updateMyProfile(data), 
    onSuccess: () => {
    
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
};

export const useChangePassword = () => {
  return useMutation({
   
    mutationFn: (data: ChangePasswordRequest) => authApi.changePassword(data),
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

export const useForgotPassword = () => {
  return useMutation({
    mutationFn: (data: ForgotPasswordRequest) => authApi.forgotPassword(data),
  });
};

export const useResetPassword = () => {
  return useMutation({
    mutationFn: (data: ResetPasswordRequest) => authApi.resetPassword(data),
  });
};