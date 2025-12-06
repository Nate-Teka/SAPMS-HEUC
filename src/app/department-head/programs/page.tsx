"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  PlusCircle, 
  Search, 
  BookOpen, 
  Award, 
  MoreVertical, 
  Loader2,
  GraduationCap
} from "lucide-react";

// --- UI Components ---
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

// --- Hooks & API ---
import { useGetMyDepartmentPrograms, useCreateProgram, useDeleteProgram } from "@/lib/api/program/program.hooks";
import { Program } from "@/lib/api/program/program.types";
import { useCurrentUser } from "@/lib/api/auth/auth.hooks";

// --- Schema ---
const ProgramSchema = z.object({
  name: z.string().min(1, "Program Name is required"),
  code: z.string().min(1, "Program Code is required"),
  totalCreditRequired: z.coerce.number().min(1, "Credits required"),
  description: z.string().optional(),
});

type ProgramFormValues = z.infer<typeof ProgramSchema>;

export default function DepartmentHeadProgramsPage() {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [programToDelete, setProgramToDelete] = React.useState<number | null>(null);

  // --- Data Fetching ---
  const { data: user, isLoading: isLoadingUser } = useCurrentUser();
  // Fetch programs specifically for this department
  const { data: programs = [], isLoading: isLoadingPrograms } = useGetMyDepartmentPrograms(); 
  
  // --- Delete Logic ---
  const { mutate: deleteProgram, isPending: isDeleting } = useDeleteProgram(() => {
    setProgramToDelete(null); // Close dialog on success
  });

  const handleDeleteConfirm = () => {
    if (programToDelete) deleteProgram(programToDelete);
  };

  // --- Filtering (Optional double-check) ---
  const myPrograms = React.useMemo(() => {
    if (!user?.departmentId) return [];
    // If the API returns strictly filtered data, this check is redundant but safe
    return programs.filter(p => Number(p.departmentId) === Number(user.departmentId));
  }, [programs, user]);

  // --- Metrics ---
  const stats = React.useMemo(() => {
    return {
      total: myPrograms.length,
      avgCredits: myPrograms.length ? Math.round(myPrograms.reduce((acc, p) => acc + p.totalCreditRequired, 0) / myPrograms.length) : 0,
    };
  }, [myPrograms]);

  // --- Search ---
  const filteredPrograms = React.useMemo(() => {
    return myPrograms.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.code.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [myPrograms, searchTerm]);

  // --- Loading State ---
  if (isLoadingPrograms || isLoadingUser) {
    return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
  }

  return (
    <div className="container mx-auto py-12 space-y-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Academic Programs</h1>
          <p className="text-muted-foreground mt-1">Manage degree programs and curriculum requirements.</p>
        </div>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="gap-2 shadow-md">
              <PlusCircle className="h-5 w-5" />
              Add Program
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Add New Program</DialogTitle>
              <DialogDescription>Create a new academic program for your department.</DialogDescription>
            </DialogHeader>
            <AddProgramForm onFormSubmit={() => setIsModalOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <Separator />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard title="Total Programs" value={stats.total} icon={BookOpen} color="text-blue-600" bg="bg-blue-50" />
        <StatCard title="Avg. Credit Load" value={stats.avgCredits} icon={Award} color="text-emerald-600" bg="bg-emerald-50" />
      </div>

      {/* Search Bar */}
      <div className="flex items-center bg-muted/30 p-4 rounded-xl border">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by program name or code..." 
            className="pl-9 bg-background"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Programs Grid */}
      {filteredPrograms.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPrograms.map((program) => (
            <ProgramCard 
                key={program.id} 
                program={program} 
                onDeleteClick={(id) => setProgramToDelete(id)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-muted/10 rounded-xl border border-dashed">
          <GraduationCap className="h-12 w-12 mb-4 opacity-50" />
          <h3 className="text-lg font-semibold">No programs found</h3>
          <p>Try adjusting your search or create a new program.</p>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!programToDelete} onOpenChange={(open) => !open && setProgramToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action will permanently delete the program. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={(e) => {
                e.preventDefault();
                handleDeleteConfirm();
              }}
              className="bg-destructive hover:bg-destructive/90"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Program"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, bg }: any) {
  return (
    <Card className="border-none shadow-sm bg-background border border-border/50">
      <CardContent className="p-6 flex items-center gap-5">
        <div className={`p-4 rounded-xl ${bg} ${color}`}>
          <Icon className="h-7 w-7" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h2 className="text-3xl font-bold tracking-tight">{value}</h2>
        </div>
      </CardContent>
    </Card>
  )
}

interface ProgramCardProps {
    program: Program;
    onDeleteClick: (id: number) => void;
}

function ProgramCard({ program, onDeleteClick }: ProgramCardProps) {
  return (
    <Card className="flex flex-col border border-border rounded-xl hover:shadow-md transition-all duration-200 group">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <Badge variant="secondary" className="font-mono text-[10px] uppercase px-2 py-0.5">
            {program.code}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Edit Details</DropdownMenuItem>
              <DropdownMenuItem>View Curriculum</DropdownMenuItem>
              <Separator className="my-1" />
              <DropdownMenuItem 
                className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                onSelect={() => onDeleteClick(program.id)}
              >
                Delete Program
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <CardTitle className="text-lg font-semibold leading-snug mt-1">
          {program.name}
        </CardTitle>
        <CardDescription className="text-xs">Department Program</CardDescription>
      </CardHeader>
      
      <CardContent className="flex-1 pt-2">
        <p className="text-sm text-muted-foreground line-clamp-3 min-h-[50px]">
          {program.description || "No description provided."}
        </p>
      </CardContent>

      <Separator className="bg-border/50" />

      <CardFooter className="pt-4 pb-4 bg-muted/10 rounded-b-xl">
        <div className="flex w-full justify-between items-center text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Award className="h-4 w-4" />
            <span>{program.totalCreditRequired} Credits</span>
          </div>
          <Button variant="secondary" size="sm" className="px-0 text-primary font-medium">
            View Details
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

// ----------------------------------------
// SUB-COMPONENT: ADD FORM
// ----------------------------------------
interface AddProgramFormProps {
  onFormSubmit: () => void;
}

function AddProgramForm({ onFormSubmit }: AddProgramFormProps) {
  const { mutate: createProgram, isPending } = useCreateProgram();

  const form = useForm<ProgramFormValues>({
    resolver: zodResolver(ProgramSchema) as any,
    defaultValues: {
      name: "",
      code: "",
      totalCreditRequired: 140, 
      description: "",
    },
  });

  function onSubmit(values: ProgramFormValues) {
    const payload = { ...values, departmentId: 0 }; 

    createProgram(payload, {
      onSuccess: () => {
        form.reset();
        onFormSubmit();
      },
    });
  }

  function onInvalid(errors: any) {
    console.error("Validation Errors:", errors);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="space-y-6">
        
        {/* Row 1: Identity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Program Name <span className="text-destructive">*</span></FormLabel>
                <FormControl><Input placeholder="e.g. Computer Science" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Program Code <span className="text-destructive">*</span></FormLabel>
                    <FormControl><Input placeholder="e.g. BSC-CS" {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="totalCreditRequired"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Required Credits <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                    <div className="relative">
                        <Input 
                            type="number" 
                            min={1} 
                            {...field} 
                            className="pl-9" 
                            onChange={(e) => {
                                const val = e.target.value;
                                field.onChange(val ? Number(val) : 0);
                            }}
                        />
                        <Award className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    </div>
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
        </div>

        {/* Row 3: Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Brief overview..." className="min-h-[100px] resize-none" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <DialogFooter className="pt-2">
          <DialogClose asChild>
            <Button type="button" variant="ghost">Cancel</Button>
          </DialogClose>
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isPending ? "Creating..." : "Create Program"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}