"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useGetSections,
  useCreateSection,
  useUpdateSection,
  useDeleteSection,
} from "@/lib/api/section/section.hooks";
import { SectionResponse } from "@/lib/api/section/section.types";
import { useGetPrograms } from "@/lib/api/student/student.hooks";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PlusCircle } from "lucide-react";

const sectionSchema = z.object({
  name: z.string().min(2, "Section name is required"),
  yearLevel: z.number().min(1, "Year level must be >= 1"),
  capacity: z.number().min(1, "Capacity must be >= 1"),
  programId: z.number().positive("Program selection is required"),
});

type SectionFormValues = z.infer<typeof sectionSchema>;

export default function SectionsPage() {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [editingSection, setEditingSection] =
    React.useState<SectionResponse | null>(null);

  const { data: sections = [], isLoading } = useGetSections();
  const { data: programs = [] } = useGetPrograms();

  const createSection = useCreateSection();
  const updateSection = useUpdateSection();
  const deleteSection = useDeleteSection();

  const form = useForm<SectionFormValues>({
    resolver: zodResolver(sectionSchema),
    defaultValues: {
      name: "",
      yearLevel: 1,
      capacity: 30,
      programId: undefined as unknown as number,
    },
  });

  const openCreateModal = () => {
    setEditingSection(null);
    form.reset({
      name: "",
      yearLevel: 1,
      capacity: 30,
      programId: undefined as any,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (section: SectionResponse) => {
    setEditingSection(section);
    form.reset({
      name: section.name,
      yearLevel: section.yearLevel,
      capacity: section.capacity,
      programId: section.programId,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (values: SectionFormValues) => {
    if (editingSection) {
      updateSection.mutate(
        { id: editingSection.id, data: values },
        { onSuccess: () => setIsModalOpen(false) }
      );
    } else {
      createSection.mutate(values, { onSuccess: () => setIsModalOpen(false) });
    }
  };

  const handleDelete = () => {
    if (!editingSection) return;
    deleteSection.mutate(editingSection.id, {
      onSuccess: () => {
        setIsDeleteOpen(false);
        setEditingSection(null);
      },
    });
  };

  return (
    <div className="container mx-auto py-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Section Management
          </h1>
          <p className="text-muted-foreground">
            Create and maintain sections for each program/year level.
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Section
        </Button>
      </div>

      {isLoading ? (
        <p>Loading sections...</p>
      ) : (
        <div className="rounded-md border">
          <table className="w-full border-collapse">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Program</th>
                <th className="px-4 py-2">Year Level</th>
                <th className="px-4 py-2">Capacity</th>
                <th className="px-4 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sections.map((section) => (
                <tr key={section.id} className="border-t">
                  <td className="px-4 py-2">{section.name}</td>
                  <td className="px-4 py-2">
                    {section.programName ?? `Program #${section.programId}`}
                  </td>
                  <td className="px-4 py-2">{section.yearLevel}</td>
                  <td className="px-4 py-2">{section.capacity}</td>
                  <td className="px-4 py-2 text-right space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditModal(section)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        setEditingSection(section);
                        setIsDeleteOpen(true);
                      }}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}

              {sections.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    No sections created yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingSection ? "Edit Section" : "Add Section"}
            </DialogTitle>
            <DialogDescription>
              {editingSection
                ? "Update the section details below."
                : "Provide details to create a new section."}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Section Name *</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="e.g., Section A, Sec 1, Group 2"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="yearLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Year Level *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={1}
                          value={field.value ?? ""}
                          onChange={(event) => {
                            const next = event.target.value;
                            field.onChange(
                              next === "" ? undefined : Number(next)
                            );
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="capacity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Capacity *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={1}
                          value={field.value ?? ""}
                          onChange={(event) => {
                            const next = event.target.value;
                            field.onChange(
                              next === "" ? undefined : Number(next)
                            );
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="programId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Program *</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(Number(value))}
                      value={field.value ? String(field.value) : undefined}
                      disabled={programs.length === 0}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select program" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {programs.map((program) => (
                          <SelectItem
                            key={program.id}
                            value={String(program.id)}
                          >
                            {program.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createSection.isPending || updateSection.isPending}
                >
                  {createSection.isPending || updateSection.isPending
                    ? "Saving..."
                    : "Save Section"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete section?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the section and make its seats unavailable for
              enrollment.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDelete}
              disabled={deleteSection.isPending}
            >
              {deleteSection.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
