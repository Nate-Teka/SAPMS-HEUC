"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { authService } from "@/services/api"
import { HopeHeader } from "@/components/hope-header"

export default function RequestCodePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [email, setEmail] = useState("")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      await authService.requestCode(email)
      router.push(`/activate/verify?email=${encodeURIComponent(email)}`)
    } catch (err: any) {
      let message = "Something went wrong. Please try again."

      // Clean up backend error message
      const rawMessage = err?.message || ""

      if (rawMessage.includes("already active")) {
        message = "Your account is already active. Redirecting to login..."
        setError(message)

        // Delay redirect for 2 seconds to show the message
        setTimeout(() => {
          router.push("/login")
        }, 2000)
      } else if (rawMessage.includes("not found")) {
        message = "No account found with that email. Please check and try again."
      } else if (rawMessage.includes("invalid") || rawMessage.includes("bad request")) {
        message = "Invalid email address. Please try again."
      }

      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <HopeHeader />
      <form className={cn("w-full max-w-md flex flex-col gap-6")} onSubmit={handleSubmit}>
        <FieldGroup>
          <div className="flex flex-col items-center gap-1 text-center">
            <h1 className="text-2xl font-bold">Activate Your Account</h1>
            <p className="text-muted-foreground text-sm text-balance">
              Enter your email address to receive a verification code.
            </p>
          </div>

          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="your.email@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </Field>

          {error && (
            <div className="text-destructive text-sm text-center transition-all">
              {error}
            </div>
          )}

          <Field>
            <Button type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send Code"}
            </Button>
          </Field>

          <Field>
            <div className="text-center text-sm">
              Already have an account?{" "}
              <a href="/login" className="underline-offset-4 hover:underline font-medium">
                Login here
              </a>
            </div>
          </Field>
        </FieldGroup>
      </form>
    </div>
  )
}
