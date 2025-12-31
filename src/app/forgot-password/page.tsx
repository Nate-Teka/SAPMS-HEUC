"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Loader2, CheckCircle, ArrowLeft, GalleryVerticalEnd } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { useForgotPassword } from "@/lib/api/auth/auth.hooks";

const forgotSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export default function ForgotPasswordPage() {
  const [isSuccess, setIsSuccess] = useState(false);
  const { mutate: sendForgotEmail, isPending } = useForgotPassword();

  const form = useForm({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = (values: { email: string }) => {
    sendForgotEmail(values, {
      onSuccess: () => {
        setIsSuccess(true);
        toast.success("Email Sent", {
          description: "Check your inbox for the reset link.",
        });
      },
      onError: () => {
        toast.error("Request Failed", {
          description: "Please try again later.",
        });
      },
    });
  };

  return (
    <div className="min-h-svh relative">
      {/* Logo */}
      <div className="absolute top-6 left-6 flex items-center gap-2 font-medium">
        <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
          <GalleryVerticalEnd className="size-4" />
        </div>
        Hope SAPMS
      </div>

      <div className="flex min-h-svh items-center justify-center p-6">
        <div className="w-full max-w-xs space-y-6">
          {isSuccess ? (
            <div className="text-center space-y-3">
              <CheckCircle className="mx-auto h-10 w-10 text-emerald-500" />
              <h2 className="text-lg font-semibold">Check your email</h2>
              <p className="text-sm text-muted-foreground">
                If an account exists for{" "}
                <strong>{form.getValues("email")}</strong>, a reset link has been
                sent.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-1 text-center">
                <h1 className="text-2xl font-semibold">Forgot password</h1>
                <p className="text-sm text-muted-foreground">
                  Enter your email to receive a reset link
                </p>
              </div>

              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input placeholder="name@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isPending}
                  >
                    {isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Send Reset Link
                  </Button>
                </form>
              </Form>
            </>
          )}
          <Link
            href="/login"
            className="flex items-center justify-center text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
