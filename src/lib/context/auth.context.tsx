"use client";

import { createContext, useContext, ReactNode, useMemo } from "react";
import { useCurrentUser } from "../api/auth/auth.hooks";
import { AuthToken } from "../api/auth/auth.types";
import { Loader2 } from "lucide-react";

interface AuthContextType {
  user: AuthToken | null;
  isLoading: boolean;
  isLoggedIn: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { data: user, isLoading, isError } = useCurrentUser();

  const isLoggedIn = !!user && !isError;

  const value = useMemo(
    () => ({
      user: user || null,
      isLoading,
      isLoggedIn,
    }),
    [user, isLoading, isLoggedIn]
  );

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
