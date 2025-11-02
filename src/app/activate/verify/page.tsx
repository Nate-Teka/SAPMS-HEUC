"use client"

import { Suspense, useState, useRef, ChangeEvent, KeyboardEvent } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { authService } from "@/services/api"
import { HopeHeader } from "@/components/hope-header"

function VerifyForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get("email")

  const [otp, setOtp] = useState<string[]>(Array(6).fill(""))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  if (!email) {
    if (typeof window !== "undefined") {
      router.push("/activate")
    }
    return <div className="text-destructive">Error: Email not found. Please start again.</div>
  }

  const handleChange = (e: ChangeEvent<HTMLInputElement>, index: number) => {
    const value = e.target.value
    if ((value.length > 1 || !/^[0-9]$/.test(value)) && value !== "") return
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    if (value !== "" && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace" && otp[index] === "" && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const fullOtp = otp.join("")
    if (fullOtp.length < 6) {
      setError("Please enter the full 6-digit code.")
      setLoading(false)
      return
    }

    try {
      await authService.verifyCode(email, fullOtp)
      router.push(`/activate/complete?email=${encodeURIComponent(email)}`)
    } catch (err: any) {
      setError(err?.message || "Invalid or expired code. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      className="w-full max-w-md flex flex-col items-center justify-center gap-6 text-center"
      onSubmit={handleSubmit}
    >
      <div className="flex flex-col items-center gap-2">
        <h1 className="text-2xl font-bold">Check your email</h1>
        <p className="text-muted-foreground text-sm">
          We've sent a 6-digit verification code to <br />
          <span className="font-medium text-foreground">{email}</span>
        </p>
      </div>

      <div className="flex justify-center gap-2 mt-2">
        {otp.map((digit, index) => (
          <Input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el
            }}
            type="text"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(e, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className="w-12 h-12 text-center text-lg font-medium"
          />
        ))}
      </div>

      {error && <div className="text-destructive text-sm">{error}</div>}

      <Button
        type="submit"
        disabled={loading || otp.join("").length < 6}
        className="w-full max-w-xs mt-1"
      >
        {loading ? "Verifying..." : "Verify Code"}
      </Button>

      <div className="text-center text-sm">
        Didn't get a code?{" "}
        <button
          type="button"
          onClick={() => router.push("/activate")}
          className="underline-offset-4 hover:underline font-medium"
        >
          Resend code
        </button>
      </div>
    </form>
  )
}

export default function VerifyPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <HopeHeader />
      <Suspense fallback={<div>Loading...</div>}>
        <VerifyForm />
      </Suspense>
    </div>
  )
}
