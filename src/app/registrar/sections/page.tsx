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
import { useGetDepartments } from "@/lib/api/department/department.hooks"; // Ensure this exists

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
import { PlusCircle, Loader2 } from "lucide-react";
import { BulkEnrollDialog } from "@/components/features/registrar/BulckEnrollDialog";

const sectionSchema = z.object({
  name: z.string().min(2, "Section name is required"),
  yearLevel: z.coerce.number().min(1, "Year level must be >= 1"),
  capacity: z.coerce.number().min(1, "Capacity must be >= 1"),
  programId: z.coerce.number().positive("Program selection is required"),
});

type SectionFormValues = z.infer<typeof sectionSchema>;

export default function SectionsPage() {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [editingSection, setEditingSection] = React.useState<SectionResponse | null>(null);
  
  // --- NEW: Context State ---
  const [selectedDeptId, setSelectedDeptId] = React.useState<number | null>(null);

  // --- Data Fetching ---
  const { data: sections = [], isLoading } = useGetSections();
  const { data: programs = [] } = useGetPrograms();
  const { data: departments = [], isLoading: loadingDepts } = useGetDepartments();

  const createSection = useCreateSection();
  const updateSection = useUpdateSection();
  const deleteSection = useDeleteSection();

  const form = useForm<SectionFormValues>({
    resolver: zodResolver(sectionSchema) as any,
    defaultValues: {
      name: "",
      yearLevel: 1,
      capacity: 30,
      programId: 0,
    },
  });

  // --- NEW: Filter Programs based on selected Dept ---
  const filteredPrograms = React.useMemo(() => {
    if (!selectedDeptId) return [];
    return programs.filter((p: any) => p.departmentId === selectedDeptId);
  }, [selectedDeptId, programs]);

  const openCreateModal = () => {
    setEditingSection(null);
    setSelectedDeptId(null); // Reset dept filter
    form.reset({
      name: "",
      yearLevel: 1,
      capacity: 30,
      programId: 0,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (section: SectionResponse) => {
    setEditingSection(section);
    
    // Find the department of the current program to auto-select it
    const program = programs.find(p => p.id === section.programId);
    if (program) {
        setSelectedDeptId(program.departmentId);
    }
    
    form.reset({
      name: section.name,
      yearLevel: section.yearLevel,
      capacity: section.capacity,
      programId: section.programId,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (values: SectionFormValues) => {
    const payload = {
        ...values,
        programId: Number(values.programId)
    };

    if (editingSection) {
      updateSection.mutate(
        { id: editingSection.id, data: payload },
        { onSuccess: () => setIsModalOpen(false) }
      );
    } else {
      createSection.mutate(payload, { onSuccess: () => setIsModalOpen(false) });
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
          <h1 className="text-3xl font-bold tracking-tight">Section Management</h1>
          <p className="text-muted-foreground">Create and maintain sections for each program/year level.</p>
        </div>
        <Button onClick={openCreateModal}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Section
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>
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
                <tr key={section.id} className="border-t hover:bg-muted/5">
                  <td className="px-4 py-2 font-medium">{section.name}</td>
                  <td className="px-4 py-2">{section.programName ?? `Program #${section.programId}`}</td>
                  <td className="px-4 py-2">{section.yearLevel}</td>
                  <td className="px-4 py-2">{section.capacity}</td>
                  <td className="px-4 py-2 text-right space-x-2">
                    <BulkEnrollDialog sectionId={section.id} sectionName={section.name} />
                    <Button size="sm" variant="outline" onClick={() => openEditModal(section)}>Edit</Button>
                    <Button size="sm" variant="destructive" onClick={() => { setEditingSection(section); setIsDeleteOpen(true); }}>Delete</Button>
                  </td>
                </tr>
              ))}
              {sections.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">No sections created yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingSection ? "Edit Section" : "Add Section"}</DialogTitle>
            <DialogDescription>
              {editingSection ? "Update the section details below." : "Provide details to create a new section."}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Section Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Section 1" {...field} />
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
                      <FormControl><Input type="number" min={1} {...field} /></FormControl>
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
                      <FormControl><Input type="number" min={1} {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* --- NEW: Context Aware Selection --- */}
              <div className="space-y-4 border p-3 rounded-md bg-muted/20">
                <div className="space-y-2">
                    <label className="text-sm font-medium">Filter by Department</label>
                    <Select 
                        value={selectedDeptId?.toString()} 
                        onValueChange={(val) => {
                            setSelectedDeptId(Number(val));
                            form.setValue("programId", 0); // Reset program on dept change
                        }}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select Department First" />
                        </SelectTrigger>
                        <SelectContent>
                            {departments.map((dept: any) => (
                                <SelectItem key={dept.id} value={dept.id.toString()}>{dept.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <FormField
                    control={form.control}
                    name="programId"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Program *</FormLabel>
                        <Select
                            onValueChange={field.onChange}
                            value={field.value ? field.value.toString() : ""}
                            disabled={!selectedDeptId}
                        >
                        <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder={selectedDeptId ? "Select Program" : "Select Department above first"} />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {filteredPrograms.map((program: any) => (
                            <SelectItem key={program.id} value={program.id.toString()}>
                                {program.name} ({program.code})
                            </SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        {selectedDeptId && filteredPrograms.length === 0 && (
                            <p className="text-xs text-amber-600">No programs found.</p>
                        )}
                        <FormMessage />
                    </FormItem>
                    )}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createSection.isPending || updateSection.isPending}>
                  {(createSection.isPending || updateSection.isPending) ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Section"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Delete Dialog ... (Same as before) */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete section?</AlertDialogTitle>
            <AlertDialogDescription>This will remove the section and make its seats unavailable.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive" onClick={handleDelete} disabled={deleteSection.isPending}>
              {deleteSection.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}