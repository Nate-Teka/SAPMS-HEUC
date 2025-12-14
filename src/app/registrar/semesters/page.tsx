// @src/app/registrar/semesters/page.tsx
"use client";

import { useState } from "react";
import * as React from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  useGetAllSemesters,
  useCreateSemester,
  useUpdateSemester,
  useSetCurrentSemester,
  useDeleteSemester,
  useRolloverSemester,
} from "@/lib/api/academic-semester/academic-semester.hooks";
import { useGetRegistrarStats } from "@/lib/api/registrar/registrar.hooks";
import {
  AcademicSemester,
  AcademicSemesterPayload,
} from "@/lib/api/academic-semester/academic-semester.types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Copy,
  GraduationCap,
  Loader2,
  Plus,
  RefreshCw,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  name: z.string().min(3, "Name is required"),
  year: z.coerce
    .number({ message: "Year must be a number" })
    .int()
    .gte(2000, "Year must be >= 2000"),
  type: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  makeCurrent: z.boolean().default(false),
});
type SemesterFormValues = z.infer<typeof formSchema>;

export default function RegistrarSemestersPage() {
  const {
    data: semesters = [],
    isLoading,
    isRefetching,
    refetch,
  } = useGetAllSemesters();
  const createSemester = useCreateSemester();
  const updateSemester = useUpdateSemester();
  const setCurrentSemester = useSetCurrentSemester();
  const deleteSemester = useDeleteSemester();
  const { data: dashboardStats, isLoading: isLoadingStats } =
    useGetRegistrarStats();

  const [isDrawerOpen, setDrawerOpen] = React.useState(false);
  const [editingSemester, setEditingSemester] =
    React.useState<AcademicSemester | null>(null);
  const [isDeleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);

  const { mutate: rollover, isPending: isRollingOver } = useRolloverSemester();
  const [rolloverTargetId, setRolloverTargetId] = useState<number | null>(null);
  const [rolloverSourceId, setRolloverSourceId] = useState<string>("");
  const [copyInstructors, setCopyInstructors] = useState(true);

  const handleRollover = () => {
    if (rolloverTargetId && rolloverSourceId) {
      rollover(
        {
          sourceSemesterId: parseInt(rolloverSourceId),
          targetSemesterId: rolloverTargetId,
          copyInstructors,
        },
        {
          onSuccess: () => setRolloverTargetId(null), // Close dialog
        }
      );
    }
  };

  const form = useForm<SemesterFormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      name: "",
      year: new Date().getFullYear(),
      makeCurrent: false,
    },
  });

  React.useEffect(() => {
    if (editingSemester) {
      form.reset({
        name: editingSemester.name,
        year: editingSemester.year,
        type: editingSemester.type ?? "",
        startDate: editingSemester.startDate ?? "",
        endDate: editingSemester.endDate ?? "",
        makeCurrent: editingSemester.isCurrent,
      });
    } else {
      form.reset({
        name: "",
        year: new Date().getFullYear(),
        makeCurrent: false,
      });
    }
  }, [editingSemester, form]);

  const closeDrawer = () => {
    setDrawerOpen(false);
    setEditingSemester(null);
  };

  const handleSubmit = (values: SemesterFormValues) => {
    const payload: AcademicSemesterPayload = {
      name: values.name.trim(),
      year: values.year,
      type: values.type?.trim() || null,
      startDate: values.startDate || null,
      endDate: values.endDate || null,
    };

    const onSuccess = (created?: AcademicSemester) => {
      toast.success(`Semester ${editingSemester ? "updated" : "created"}`, {
        description: `${payload.name} (${payload.year})`,
      });
      closeDrawer();

      if (
        (values.makeCurrent && created?.id) ||
        (values.makeCurrent && editingSemester)
      ) {
        const targetId = created?.id ?? editingSemester!.id;
        setCurrentSemester.mutate(targetId, {
          onSuccess: () =>
            toast.success("Current semester updated", {
              description: payload.name,
            }),
          onError: (err: any) =>
            toast.error("Failed to set current semester", {
              description: err.message,
            }),
        });
      }
    };

    if (editingSemester) {
      updateSemester.mutate(
        { id: editingSemester.id, payload },
        {
          onSuccess: () => onSuccess(editingSemester),
          onError: (err: any) =>
            toast.error("Update failed", {
              description: err.message ?? "Try again later.",
            }),
        }
      );
    } else {
      createSemester.mutate(payload, {
        onSuccess,
        onError: (err: any) =>
          toast.error("Creation failed", {
            description: err.message ?? "Try again later.",
          }),
      });
    }
  };

  const currentSemester = semesters.find((s) => s.isCurrent);
  const nextSemester = semesters.find((s) => s.id > (currentSemester?.id || 0));
  // Helper to calculate semester progress
  const getSemesterProgress = () => {
    if (!currentSemester?.startDate || !currentSemester?.endDate) return 0;
    const start = new Date(currentSemester.startDate).getTime();
    const end = new Date(currentSemester.endDate).getTime();
    const now = new Date().getTime();
    const total = end - start;
    const current = now - start;
    const percentage = Math.min(100, Math.max(0, (current / total) * 100));
    return Math.round(percentage);
  };
  const progress = getSemesterProgress();

  const stats = {
    total: semesters.length,
    currentName: currentSemester?.name ?? "—",
    currentYear: currentSemester?.year ?? "—",
  };

  return (
    <main className="flex flex-col p-6 space-y-6 animate-in fade-in duration-500">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">
            Registrar · Scheduling
          </p>
          <h1 className="text-4xl font-semibold tracking-tight">
            Academic Semesters
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage school years like “2018 2nd Sem” and mark the active term.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isRefetching}
          >
            {isRefetching ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            Refresh
          </Button>
          <Button onClick={() => setDrawerOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> New Semester
          </Button>
        </div>
      </header>

      {/* --- NEW COMPREHENSIVE CARDS --- */}
      <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Card 1: Current Semester Status */}
        {/* Card 1: Current Semester Status */}
        <Card className="relative overflow-hidden border-l-4 border-l-green-500 shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Current Term
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-green-700">
              {dashboardStats?.currentSemesterName || "No Active Semester"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mt-2 space-y-3">
              {/* If you have dates in the stats DTO, use them, otherwise fallback to finding it in the semesters list */}
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Start</span>
                <span>End</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span>Progress</span>
                  <span>
                    {dashboardStats?.semesterProgressPercentage || 0}%
                  </span>
                </div>
                <Progress
                  value={dashboardStats?.semesterProgressPercentage || 0}
                  className="h-2"
                />
              </div>
              <p className="text-xs text-muted-foreground pt-2">
                Status:{" "}
                <span className="font-semibold text-foreground">
                  {dashboardStats?.semesterStatus || "INACTIVE"}
                </span>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Academic Overview (NOW REAL DATA) */}
        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4" /> Academic Overview
            </CardDescription>
            <CardTitle className="text-2xl font-bold">
              {isLoadingStats ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                dashboardStats?.totalEnrolledStudents || 0
              )}
              <span className="text-sm font-normal text-muted-foreground ml-2">
                Students Enrolled
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 mt-2">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  Active Offerings
                </p>
                <p className="text-lg font-semibold flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-blue-500" />
                  {isLoadingStats
                    ? "-"
                    : dashboardStats?.totalActiveOfferings || 0}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Pending Grades</p>
                <p className="text-lg font-semibold flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                  {isLoadingStats
                    ? "-"
                    : dashboardStats?.studentsWithPendingGrades || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        {/* Card 3: Next Steps / Rollover Readiness */}
        <Card className="shadow-sm bg-muted/20">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <ArrowRight className="h-4 w-4" /> Up Next
            </CardDescription>
            <CardTitle className="text-xl font-semibold">
              {nextSemester ? nextSemester.name : "No Planned Semester"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mt-2 space-y-4">
              <p className="text-sm text-muted-foreground">
                {nextSemester
                  ? "Ready for planning. Course offerings can be rolled over."
                  : "Create a new semester to begin planning for the next term."}
              </p>
              {nextSemester && (
                <Button
                  size="sm"
                  className="w-full gap-2"
                  onClick={() => setRolloverTargetId(nextSemester.id)}
                >
                  <Copy className="h-4 w-4" /> Rollover Courses
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="rounded-2xl border bg-card">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold">Semester Catalog</h2>
            <p className="text-sm text-muted-foreground">
              All terms remain visible so schedulers can attach offerings to any
              semester.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading semesters…
          </div>
        ) : (
          <div className="overflow-x-auto px-4 pb-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {semesters.map((semester: AcademicSemester) => (
                  <TableRow key={semester.id} className="text-sm">
                    <TableCell className="font-medium">
                      {semester.name}
                    </TableCell>
                    <TableCell>{semester.year}</TableCell>
                    <TableCell>{semester.type || "—"}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {semester.startDate && semester.endDate
                        ? `${semester.startDate} — ${semester.endDate}`
                        : "Not specified"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={semester.isCurrent ? "primary" : "outline"}
                        className="gap-1"
                      >
                        {semester.isCurrent && (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        {semester.isCurrent ? "Current" : "Available"}
                      </Badge>
                    </TableCell>
                    <TableCell className="space-x-2 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setRolloverTargetId(semester.id)}
                        title="Copy courses from another semester"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      {!semester.isCurrent && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setCurrentSemester.mutate(semester.id, {
                              onSuccess: () =>
                                toast.success("Current semester updated", {
                                  description: semester.name,
                                }),
                              onError: (err: any) =>
                                toast.error("Failed to set current", {
                                  description: err.message,
                                }),
                            })
                          }
                        >
                          Make Current
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditingSemester(semester);
                          setDrawerOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => {
                          setEditingSemester(semester);
                          setDeleteConfirmOpen(true);
                        }}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {semesters.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-12 text-center text-muted-foreground"
                    >
                      No semesters yet. Create your first academic term.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <Sheet
        open={isDrawerOpen}
        onOpenChange={(open) => (!open ? closeDrawer() : setDrawerOpen(true))}
      >
        <SheetContent className="w-full max-w-md">
          <SheetHeader>
            <SheetTitle>
              {editingSemester ? "Edit Semester" : "Create Semester"}
            </SheetTitle>
            <SheetDescription>
              Use Filipino naming like “2018 2nd Sem”. Dates are optional if
              your registrar doesn’t track them.
            </SheetDescription>
          </SheetHeader>

          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="mt-6 space-y-5"
          >
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                placeholder="e.g. 2024 1st Sem"
                {...form.register("name")}
              />
              {form.formState.errors.name && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Academic Year</Label>
              <Input
                type="number"
                placeholder="2024"
                {...form.register("year")}
              />
              {form.formState.errors.year && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.year.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Type (optional)</Label>
              <Input
                placeholder="Regular / Summer / etc."
                {...form.register("type")}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Start Date (optional)</Label>
                <Input type="date" {...form.register("startDate")} />
              </div>
              <div className="space-y-2">
                <Label>End Date (optional)</Label>
                <Input type="date" {...form.register("endDate")} />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm">
              <input
                type="checkbox"
                className="h-4 w-4"
                {...form.register("makeCurrent")}
              />
              Set as current semester
            </label>

            <Button
              type="submit"
              className="w-full"
              disabled={createSemester.isPending || updateSemester.isPending}
            >
              {(createSemester.isPending || updateSemester.isPending) && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {editingSemester ? "Save changes" : "Create semester"}
            </Button>
          </form>
        </SheetContent>
      </Sheet>

      <Dialog open={isDeleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete semester</DialogTitle>
            <DialogDescription>
              {`This will hide ${editingSemester?.name} from dropdowns but keeps historical data intact.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (!editingSemester) return;
                deleteSemester.mutate(editingSemester.id, {
                  onSuccess: () => {
                    toast.success("Semester deleted");
                    setDeleteConfirmOpen(false);
                    setEditingSemester(null);
                  },
                  onError: (err: any) =>
                    toast.error("Deletion failed", {
                      description: err.message,
                    }),
                });
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!rolloverTargetId}
        onOpenChange={(open) => !open && setRolloverTargetId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Copy Course Offerings</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <p className="text-sm text-muted-foreground">
              This will copy all active courses into the selected semester.
              Students and grades will <strong>not</strong> be copied.
            </p>

            <div className="grid gap-2">
              <Label>Copy FROM (Source)</Label>
              <Select onValueChange={setRolloverSourceId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a past semester" />
                </SelectTrigger>
                <SelectContent>
                  {semesters
                    ?.filter((s) => s.id !== rolloverTargetId) // Don't allow copying from self
                    .map((s) => (
                      <SelectItem key={s.id} value={s.id.toString()}>
                        {s.name} ({s.year})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="copyInst"
                checked={copyInstructors}
                onChange={(e) => setCopyInstructors(e.target.checked)}
                className="rounded border-gray-300"
              />
              <Label htmlFor="copyInst">Keep Instructor Assignments?</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRolloverTargetId(null)}>
              Cancel
            </Button>
            <Button onClick={handleRollover} disabled={isRollingOver}>
              {isRollingOver ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Copy className="w-4 h-4 mr-2" />
              )}
              Start Copy
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
