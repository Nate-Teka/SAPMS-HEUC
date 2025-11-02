"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { jwtDecode } from "jwt-decode";
import { authService } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { HopeHeader } from "@/components/hope-header";

// --- Helper: Decide redirect path based on role ---
const getDashboardPath = (roles: string[]): string => {
  if (roles.includes("SYSTEM_ADMIN")) return "/admin";
  if (roles.includes("DEPARTMENT_HEAD")) return "/department-head";
  if (roles.includes("INSTRUCTOR")) return "/instructor";
  if (roles.includes("STUDENT")) return "/student";
  return "/dashboard";
};

interface DecodedToken {
  authorities: string[];
  email: string;
  exp: number;
  iat: number;
  id: number;
  sub: string;
}

function CompleteProfileForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!email) {
    if (typeof window !== "undefined") {
      router.push("/activate");
    }
    return (
      <div className="text-destructive text-center">
        Error: Email not found. Please start again.
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const newPassword = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;
    const gender = formData.get("gender") as string;
    const phoneNumber = formData.get("phone") as string;

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      setLoading(false);
      return;
    }

    try {
      const res = await authService.completeProfile({
        email,
        newPassword,
        gender,
        phoneNumber,
      });

      if (typeof window !== "undefined" && res.token) {
        // 1️⃣ Save token
        localStorage.setItem("authToken", res.token);

        // 2️⃣ Decode token to extract roles
        const decoded: DecodedToken = jwtDecode(res.token);
        const roles = decoded.authorities || [];

        // 3️⃣ Redirect based on role
        const redirectPath = getDashboardPath(roles);
        router.push(redirectPath);
      }
    } catch (err: any) {
      setError(
        err?.message || "Failed to complete profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="w-full max-w-md flex flex-col gap-6"
      onSubmit={handleSubmit}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-bold">Complete Your Profile</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Just one last step. Set your password and personal details.
          </p>
        </div>

        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" name="email" type="email" value={email} disabled />
        </Field>

        <Field>
          <FieldLabel htmlFor="password">New Password</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            required
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="confirmPassword">Confirm Password</FieldLabel>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="••••••••"
            required
          />
        </Field>

        <div className="flex gap-4">
          <Field className="flex-1">
            <FieldLabel htmlFor="gender">Gender</FieldLabel>
            <Select name="gender" required>
              <SelectTrigger id="gender">
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MALE">Male</SelectItem>
                <SelectItem value="FEMALE">Female</SelectItem>
                <SelectItem value="UNSPECIFIED">Prefer not to say</SelectItem>
              </SelectContent>
            </Select>
          </Field>

          <Field className="flex-1">
            <FieldLabel htmlFor="phone">Phone Number (Optional)</FieldLabel>
            <Input id="phone" name="phone" type="tel" placeholder="+251..." />
          </Field>
        </div>

        {error && (
          <div className="text-destructive text-sm text-center">{error}</div>
        )}

        <Field>
          <Button type="submit" disabled={loading}>
            {loading ? "Activating..." : "Complete Activation"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}

export default function CompleteProfilePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <HopeHeader />
      <Suspense fallback={<div>Loading...</div>}>
        <CompleteProfileForm />
      </Suspense>
    </div>
  );
}
