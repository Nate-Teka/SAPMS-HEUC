"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { jwtDecode } from "jwt-decode"
import { authService } from "@/services/api"

// --- Helper: Determine redirect path based on roles ---
const getDashboardPath = (roles: string[]): string => {
  if (roles.includes("SYSTEM_ADMIN")) return "/admin"
  if (roles.includes("DEPARTMENT_HEAD")) return "/department-head"
  if (roles.includes("INSTRUCTOR")) return "/instructor"
  if (roles.includes("STUDENT")) return "/student"
  return "/dashboard"
}

// --- Token structure (for type safety) ---
interface DecodedToken {
  authorities: string[]
  email: string
  exp: number
  iat: number
  id: number
  sub: string
}

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const username = (formData.get("username") || "").toString()
    const password = (formData.get("password") || "").toString()

    try {
      const res = await authService.login({ username, password })

      if (!res || !res.token) {
        throw new Error("Invalid response from server")
      }

      // 1️⃣ Save token
      if (typeof window !== "undefined") {
        localStorage.setItem("authToken", res.token)
        console.log("Token saved:", res.token)
      }

      // 2️⃣ Decode token to extract roles
      const decoded: DecodedToken = jwtDecode(res.token)
      const roles = decoded.authorities || []

      // 3️⃣ Determine correct redirect path
      const redirectPath = getDashboardPath(roles)

      // 4️⃣ Redirect to the role-based dashboard
      router.push(redirectPath)
    } catch (err: any) {
      setError(err?.message || "Login failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={handleSubmit}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Login to your account</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Enter your username and password to access your dashboard.
          </p>
        </div>

        <Field>
          <FieldLabel htmlFor="username">Username</FieldLabel>
          <Input
            id="username"
            name="username"
            type="text"
            placeholder="username"
            required
          />
        </Field>

        <Field>
          <div className="flex items-center">
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <a
              href="#"
              className="ml-auto text-sm underline-offset-4 hover:underline"
            >
              Forgot your password?
            </a>
          </div>
          <Input id="password" name="password" type="password" required />
        </Field>

        {error && (
          <div className="text-destructive text-sm text-center">
            {error}
          </div>
        )}

        <Field>
          <Button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </Button>
        </Field>

        <div className="text-center text-sm">
          New user?{" "}
          <a
            href="/activate"
            className="underline-offset-4 hover:underline font-medium"
          >
            Activate your account
          </a>
        </div>
      </FieldGroup>
    </form>
  )
}
