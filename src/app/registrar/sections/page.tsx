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
import { useGetDepartments } from "@/lib/api/department/department.hooks";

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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
    Plus, 
    Loader2, 
    Search, 
    LayoutGrid, 
    Building2, 
    BookOpen,
    Users,
    Trash2,
    Edit,
    Filter
} from "lucide-react";
import { BulkEnrollDialog } from "@/components/features/registrar/BulckEnrollDialog";
import { Toaster } from "sonner";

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
  
  // Filter States
  const [selectedDeptId, setSelectedDeptId] = React.useState<string>("ALL");
  const [searchTerm, setSearchTerm] = React.useState("");

  // Data Fetching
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

  // Derived Metrics
  const metrics = React.useMemo(() => {
      const totalCapacity = sections.reduce((acc, curr) => acc + curr.capacity, 0);
      return { total: sections.length, capacity: totalCapacity };
  }, [sections]);

  // Filter Logic
  const filteredSections = React.useMemo(() => {
    return sections.filter(section => {
        const matchesSearch = 
            section.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
            section.programName.toLowerCase().includes(searchTerm.toLowerCase());
        
        // Note: For real dept filtering, we need to map deptId from the section data 
        // OR filter by string name if backend sends it. 
        // Assuming backend sends `departmentName`:
        const matchesDept = selectedDeptId === "ALL" 
            ? true 
            : section.departmentName === departments.find((d: any) => d.id.toString() === selectedDeptId)?.name;

        return matchesSearch && matchesDept;
    });
  }, [sections, searchTerm, selectedDeptId, departments]);

  // Programs for Modal Dropdown (Filtered by selected Dept inside modal logic)
  // We handle this dynamically in the form render or keep simple list

  const openCreateModal = () => {
    setEditingSection(null);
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
    <div className="flex flex-col p-6 space-y-6 animate-in fade-in duration-500">
      <Toaster position="top-center" richColors />
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Section Management</h1>
          <p className="text-sm text-muted-foreground">Manage student groups, capacities, and program assignments.</p>
        </div>
        <Button onClick={openCreateModal} className="h-9 gap-2">
          <Plus className="h-4 w-4" /> Add Section
        </Button>
      </div>

      {/* Stat Cards (Mini Dashboard) */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Sections</CardTitle>
                <LayoutGrid className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{metrics.total}</div>
            </CardContent>
        </Card>
        <Card className="border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Capacity</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{metrics.capacity}</div>
                <p className="text-xs text-muted-foreground">Seats across all sections</p>
            </CardContent>
        </Card>
      </div>

      <Separator />

      {/* Main Content */}
      <Card className="border shadow-sm bg-background">
        <CardHeader className="pb-3 border-b bg-muted/5">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between mt-3 gap-14">
                <div>
                    <CardTitle className="text-base font-semibold">Active Sections</CardTitle>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-10 w-full xl:w-auto">
                    {/* Dept Filter */}
                    <div className="w-full sm:w-[200px]">
                        <Select value={selectedDeptId} onValueChange={setSelectedDeptId}>
                            <SelectTrigger className="h-8 bg-background border-dashed shadow-sm">
                                <div className="flex items-center gap-2 truncate">
                                    <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                                    <SelectValue placeholder="Department" />
                                </div>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">All Departments</SelectItem>
                                {departments.map((dept: any) => (
                                    <SelectItem key={dept.id} value={dept.id.toString()}>{dept.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Search */}
                    <div className="relative w-full sm:w-64">
                        <Search className="absolute left-2.5 top-2 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Search sections or programs..." 
                            className="pl-8 h-8 bg-background shadow-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>
        </CardHeader>

        <CardContent className="p-0">
            {isLoading ? (
                <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
            ) : (
                <Table>
                    <TableHeader className="bg-muted/50">
                        <TableRow>
                            <TableHead className="pl-6 w-[200px]">Section Name</TableHead>
                            <TableHead>Program</TableHead>
                            <TableHead>Department</TableHead> {/* NEW COLUMN */}
                            <TableHead>Year Level</TableHead>
                            <TableHead>Capacity</TableHead>
                            <TableHead className="text-right pr-6">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredSections.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground text-sm">No sections found.</TableCell>
                            </TableRow>
                        ) : (
                            filteredSections.map((section) => (
                                <TableRow key={section.id} className="hover:bg-muted/5">
                                    <TableCell className="pl-6 font-medium text-foreground">
                                        {section.name}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium">{section.programName}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                            <Building2 className="h-3 w-3 opacity-50" />
                                            {section.departmentName || "N/A"}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="secondary" className="text-[10px] px-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-100">
                                            Year {section.yearLevel}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                            <Users className="h-3.5 w-3.5" />
                                            {section.capacity}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right pr-6">
                                        <div className="flex items-center justify-end gap-2 space-x-2">
                                            {/* Reuse your existing Enroll component */}
                                            <BulkEnrollDialog sectionId={section.id} sectionName={section.name} />
                                            
                                            <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-blue-600" onClick={() => openEditModal(section)}>
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-red-600 hover:bg-red-50" onClick={() => { setEditingSection(section); setIsDeleteOpen(true); }}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            )}
        </CardContent>
      </Card>

      {/* --- CREATE / EDIT MODAL --- */}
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
                    <FormLabel>Section Name</FormLabel>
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
                      <FormLabel>Year Level</FormLabel>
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
                      <FormLabel>Capacity</FormLabel>
                      <FormControl><Input type="number" min={1} {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Program Selection Logic (Could be enhanced with cascading dropdowns) */}
              <FormField
                control={form.control}
                name="programId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Program</FormLabel>
                    <Select 
                        onValueChange={field.onChange} 
                        value={field.value ? field.value.toString() : ""}
                    >
                        <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Program" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent className="max-h-[200px]">
                            {programs.map((program: any) => (
                                <SelectItem key={program.id} value={program.id.toString()}>
                                    {program.name} ({program.code})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createSection.isPending || updateSection.isPending}>
                  {(createSection.isPending || updateSection.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Delete Dialog (Same as before) */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete section?</AlertDialogTitle>
            <AlertDialogDescription>This will remove the section and make its seats unavailable.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={handleDelete} disabled={deleteSection.isPending}>
              {deleteSection.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}