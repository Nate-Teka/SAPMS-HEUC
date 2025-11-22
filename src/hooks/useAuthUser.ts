"use client";

import { useEffect, useState } from "react";
import { authService } from "@/services/api";

export function useAuthUser() {
  const [user, setUser] = useState<{
    name: string;
    email: string;
    avatar: string;
  } | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUser() {
      try {
        const profile = await authService.getProfile();

        setUser({
          name: profile.fullName || profile.username || "Unknown User",
          email: profile.email || "unknown@example.com",
          avatar: profile.avatarUrl || "/default-avatar.png",
        });
      } catch (err) {
        console.error("Failed to load /auth/me", err);
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, []);

  return { user, loading };
}
