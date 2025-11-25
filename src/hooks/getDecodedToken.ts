"use client";

import { jwtDecode } from "jwt-decode";

export function getDecodedToken<T>(): T | null {
  let token: string | null = null;

  if (typeof window !== "undefined") {
    token = localStorage.getItem("authToken");
  }
  if (!token) return null;

  try {
    return jwtDecode<T>(token);
  } catch {
    return null;
  }
}
