"use client"

import { useState } from "react" // 1. Import useState
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"
import { jwtDecode } from "jwt-decode"
import { useLogin } from "@/lib/api/auth/auth.hooks"
import { Eye, EyeOff } from "lucide-react" // 2. Import Icons

const getDashboardPath = (roles: string[]): string => {
  if (roles.includes("SYSTEM_ADMIN")) return "/admin"
  if (roles.includes("DEPARTMENT_HEAD")) return "/department-head"
  if (roles.includes("INSTRUCTOR")) return "/instructor"
  if (roles.includes("STUDENT")) return "/student"
  if (roles.includes("REGISTRAR")) return "/registrar"
  if (roles.includes("PROGRAM_OFFICER")) return "/program-officer"
  if (roles.includes("VICE_PRESIDENT")) return "/vice-president"
  return "/dashboard"
}

interface DecodedToken {
  authorities?: string[]
  email?: string
  exp?: number
  iat?: number
  id?: number
  sub?: string
}

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const router = useRouter()
  const loginMutation = useLogin()
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const formData = new FormData(e.currentTarget)
    const email = (formData.get("email") || "").toString()
    const password = (formData.get("password") || "").toString()

    loginMutation.mutate(
      { email, password },
      {
        onSuccess: (data) => {
          if (typeof window !== "undefined") {
            localStorage.setItem("authToken", data.token)
          }

          const decoded = jwtDecode(data.token) as DecodedToken
          const roles = decoded?.authorities || []

          const redirectPath = getDashboardPath(roles)
          router.push(redirectPath)
        },
        onError: (err: any) => {
          console.error("Login mutation failed:", err)
        },
      }
    )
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
            Enter your email and password to access your dashboard.
          </p>
        </div>

        {/* Email field */}
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            required
          />
        </Field>

        {/* Password field - UPDATED */}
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
          
          {/* Relative wrapper to position the button */}
          <div className="relative">
            <Input
              id="password"
              name="password"
              // Toggle type between text and password
              type={showPassword ? "text" : "password"} 
              required
              // Add padding right so text doesn't go under the button
              className="pr-10" 
            />
            <Button
              type="button" // Important: prevents form submission
              variant="ghost"
              size="sm"
              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-muted-foreground"
              onClick={() => setShowPassword((prev) => !prev)}
              tabIndex={-1} // Optional: prevents tabbing to the eye icon
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="sr-only">
                {showPassword ? "Hide password" : "Show password"}
              </span>
            </Button>
          </div>
        </Field>

        {/* Error message */}
        {loginMutation.isError && (
          <div className="text-destructive text-sm text-center">
            {(loginMutation.error as any)?.response?.data?.message ||
              (loginMutation.error as any)?.message ||
              "Login failed. Please try again."}
          </div>
        )}

        {/* Submit button */}
        <Field>
          <Button type="submit" disabled={loginMutation.isPending}>
            {loginMutation.isPending ? "Signing in..." : "Login"}
          </Button>
        </Field>

        {/* Activate account link */}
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