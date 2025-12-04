// @src/app/registrar/semesters/page.tsx
"use client";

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
} from "@/lib/api/academic-semester/academic-semester.hooks";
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
import { Label } from "@/components/ui/label";
import { CalendarRange, CheckCircle2, Loader2, Plus, RefreshCw } from "lucide-react";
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
  const { data: semesters = [], isLoading, isRefetching, refetch } = useGetAllSemesters();
  const createSemester = useCreateSemester();
  const updateSemester = useUpdateSemester();
  const setCurrentSemester = useSetCurrentSemester();
  const deleteSemester = useDeleteSemester();

  const [isDrawerOpen, setDrawerOpen] = React.useState(false);
  const [editingSemester, setEditingSemester] = React.useState<AcademicSemester | null>(null);
  const [isDeleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);

  const form = useForm<SemesterFormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: { name: "", year: new Date().getFullYear(), makeCurrent: false },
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
      form.reset({ name: "", year: new Date().getFullYear(), makeCurrent: false });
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

      if ((values.makeCurrent && created?.id) || (values.makeCurrent && editingSemester)) {
        const targetId = created?.id ?? editingSemester!.id;
        setCurrentSemester.mutate(targetId, {
          onSuccess: () =>
            toast.success("Current semester updated", { description: payload.name }),
          onError: (err: any) =>
            toast.error("Failed to set current semester", { description: err.message }),
        });
      }
    };

    if (editingSemester) {
      updateSemester.mutate(
        { id: editingSemester.id, payload },
        {
          onSuccess: () => onSuccess(editingSemester),
          onError: (err: any) =>
            toast.error("Update failed", { description: err.message ?? "Try again later." }),
        },
      );
    } else {
      createSemester.mutate(payload, {
        onSuccess,
        onError: (err: any) =>
          toast.error("Creation failed", { description: err.message ?? "Try again later." }),
      });
    }
  };

  const currentSemester = semesters.find((s) => s.isCurrent);
  const stats = {
    total: semesters.length,
    currentName: currentSemester?.name ?? "—",
    currentYear: currentSemester?.year ?? "—",
  };

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">Registrar · Scheduling</p>
          <h1 className="text-4xl font-semibold tracking-tight">Academic Semesters</h1>
          <p className="text-muted-foreground mt-1">
            Manage school years like “2018 2nd Sem” and mark the active term.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()} disabled={isRefetching}>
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

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Total Semesters</CardDescription>
            <CardTitle className="text-3xl font-bold">{stats.total}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Current Semester</CardDescription>
            <CardTitle className="text-3xl font-bold">{stats.currentName}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Current Year</CardDescription>
            <CardTitle className="text-3xl font-bold">{stats.currentYear}</CardTitle>
          </CardHeader>
        </Card>
      </section>

      <section className="rounded-2xl border bg-card">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold">Semester Catalog</h2>
            <p className="text-sm text-muted-foreground">
              All terms remain visible so schedulers can attach offerings to any semester.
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
                    <TableCell className="font-medium">{semester.name}</TableCell>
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
                        {semester.isCurrent && <CheckCircle2 className="h-3.5 w-3.5" />}
                        {semester.isCurrent ? "Current" : "Available"}
                      </Badge>
                    </TableCell>
                    <TableCell className="space-x-2 text-right">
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
                    <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">
                      No semesters yet. Create your first academic term.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <Sheet open={isDrawerOpen} onOpenChange={(open) => (!open ? closeDrawer() : setDrawerOpen(true))}>
        <SheetContent className="w-full max-w-md">
          <SheetHeader>
            <SheetTitle>{editingSemester ? "Edit Semester" : "Create Semester"}</SheetTitle>
            <SheetDescription>
              Use Filipino naming like “2018 2nd Sem”. Dates are optional if your registrar doesn’t track them.
            </SheetDescription>
          </SheetHeader>

          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="mt-6 space-y-5"
          >
            <div className="space-y-2">
              <Label>Name</Label>
              <Input placeholder="e.g. 2024 1st Sem" {...form.register("name")} />
              {form.formState.errors.name && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Academic Year</Label>
              <Input type="number" placeholder="2024" {...form.register("year")} />
              {form.formState.errors.year && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.year.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Type (optional)</Label>
              <Input placeholder="Regular / Summer / etc." {...form.register("type")} />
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
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>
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
                    toast.error("Deletion failed", { description: err.message }),
                });
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}