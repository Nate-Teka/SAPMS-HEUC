"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, AlertTriangle } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useRequestGradeChange } from "@/lib/api/gradebook/gradebook.hooks";

const requestSchema = z.object({
  newScore: z.coerce
    .number()
    .min(0, "Score cannot be negative"),
  reason: z.string().min(10, "Please provide a valid reason (min 10 chars)"),
});

interface RequestGradeChangeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: {
    enrollmentId: number;
    assessmentId: number;
    studentName: string;
    assessmentName: string;
    currentScore: number;
    maxScore: number;
  };
}

export function RequestGradeChangeDialog({
  open,
  onOpenChange,
  data,
}: RequestGradeChangeDialogProps) {
  const { mutate: requestChange, isPending } = useRequestGradeChange(() =>
    onOpenChange(false)
  );

  const form = useForm({
    resolver: zodResolver(requestSchema) as any,
    defaultValues: {
      newScore: data.currentScore || 0,
      reason: "",
    },
  });

  const onSubmit = (values: any) => {
    if (values.newScore > data.maxScore) {
      form.setError("newScore", {
        message: `Score cannot exceed max of ${data.maxScore}`,
      });
      return;
    }

    requestChange({
      enrollmentId: data.enrollmentId,
      assessmentId: data.assessmentId,
      newScore: values.newScore,
      reason: values.reason,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Request Grade Correction</DialogTitle>
          <DialogDescription>
            Submit a request to the Department Head to modify this locked grade.
          </DialogDescription>
        </DialogHeader>

        <div className="bg-amber-50 border-l-4 border-amber-500 p-3 rounded text-sm text-amber-800 mb-2">
          <div className="font-semibold">{data.studentName}</div>
          <div>
            {data.assessmentName} • Current: <strong>{data.currentScore}</strong> / {data.maxScore}
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="newScore"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Correct Score</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(e.target.valueAsNumber)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason for Change</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g. Calculation error on Question 4..."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Request
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}