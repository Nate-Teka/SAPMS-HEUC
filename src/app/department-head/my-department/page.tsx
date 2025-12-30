"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Save,
  Loader2,
  Info,
  Hash
} from "lucide-react";
import { Toaster } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

import { useGetMyDepartment, useUpdateDepartment } from "@/lib/api/department/department.hooks";

// --- Validation Schema ---
// Note: We make 'code' and 'name' optional in the schema if they aren't being submitted,
// OR we ensure they are always present.
const departmentFormSchema = z.object({
  // These are read-only in UI, but kept for state.
  // We allow empty strings here to prevent validation blocking submission if DB has bad data.
  name: z.string().optional(), 
  code: z.string().optional(),
  
  // These are editable
  contactEmail: z.string().email("Invalid email address").optional().or(z.literal("")),
  contactPhone: z.string().min(10, "Phone number is too short").optional().or(z.literal("")),
  officeLocation: z.string().max(100, "Location too long").optional(),
  description: z.string().max(500, "Description too long").optional(),
});

type DepartmentFormValues = z.infer<typeof departmentFormSchema>;

export default function DepartmentDetailsPage() {
  const { data: department, isLoading } = useGetMyDepartment();
  const { mutate: updateDepartment, isPending } = useUpdateDepartment();

  const form = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentFormSchema),
    defaultValues: {
      name: "",
      code: "",
      contactEmail: "",
      contactPhone: "",
      officeLocation: "",
      description: "",
    },
  });

  React.useEffect(() => {
    if (department) {
      form.reset({
        name: department.name || "",
        code: department.code || "",
        contactEmail: department.contactEmail || "",
        contactPhone: department.contactPhone || "",
        officeLocation: department.officeLocation || "",
        description: department.description || "", 
      });
    }
  }, [department?.id, form]); 

  const onSubmit = (values: DepartmentFormValues) => {
    if (!department) return;
    
    const payload = {
        code: values.code || department.code, 
        contactEmail: values.contactEmail,
        contactPhone: values.contactPhone,
        officeLocation: values.officeLocation,
        description: values.description,
       
    };

    updateDepartment({
      id: department.id,
      data: payload as any, 
    });
  };

  const onError = (errors: any) => {
    console.log("Form Validation Errors:", errors);
  };

  if (isLoading) {
    return <DepartmentSkeleton />;
  }

  if (!department) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-muted-foreground">
        <Building2 className="h-12 w-12 mb-4 opacity-20" />
        <p>Department information not found.</p>
      </div>
    );
  }

  return (
    <div className="container max-w-5xl mx-auto py-8 space-y-8 animate-in fade-in duration-500">
      <Toaster position="top-center" richColors />
      
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
          <Building2 className="h-8 w-8 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Department Settings</h1>
          <p className="text-muted-foreground">
            Manage your department's public profile and contact information.
          </p>
        </div>
      </div>

      <Separator />

      <div className="grid gap-8 lg:grid-cols-3">
        
        <div className="space-y-6">
          <Card className="border-none shadow-none bg-transparent lg:bg-card lg:border lg:shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Identity</CardTitle>
              <CardDescription>Core identification details.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50 border space-y-3">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-background rounded-md shadow-sm">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase">Name</p>
                        <p className="font-semibold">{department.name}</p>
                    </div>
                </div>
                <Separator />
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-background rounded-md shadow-sm">
                        <Hash className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase">Code</p>
                        <Badge variant="outline" className="font-mono mt-0.5">{department.code}</Badge>
                    </div>
                </div>
              </div>
              
              <div className="text-xs text-muted-foreground bg-blue-50 text-blue-700 p-3 rounded-md border border-blue-100 flex gap-2">
                <Info className="h-4 w-4 shrink-0" />
                To change Name or Code, contact the Registrar.
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit, onError)}>
                <CardHeader>
                  <CardTitle>Department Details</CardTitle>
                  <CardDescription>
                    Update location and contact information.
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-6">
                  
                  <div className="grid gap-2">
                    <h3 className="text-sm font-semibold flex items-center gap-2 mb-2">
                        <MapPin className="h-4 w-4 text-primary" /> Location & Description
                    </h3>
                    <div className="grid gap-4">
                        <FormField
                            control={form.control}
                            name="officeLocation"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Office Location</FormLabel>
                                <FormControl>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input placeholder="e.g. Building B, Room 304" className="pl-9" {...field} />
                                </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>About the Department</FormLabel>
                                <FormControl>
                                <Textarea 
                                    placeholder="Brief overview of the department's mission..." 
                                    className="resize-none min-h-[100px]" 
                                    {...field} 
                                />
                                </FormControl>
                                <FormDescription>This will be displayed on the student portal.</FormDescription>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                    </div>
                  </div>

                  <Separator />

                  <div className="grid gap-2">
                    <h3 className="text-sm font-semibold flex items-center gap-2 mb-2">
                        <Phone className="h-4 w-4 text-primary" /> Contact Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="contactEmail"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Official Email</FormLabel>
                                <FormControl>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input placeholder="dept@university.edu" className="pl-9" {...field} />
                                </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="contactPhone"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Phone Number</FormLabel>
                                <FormControl>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input placeholder="+251 9..." className="pl-9" {...field} />
                                </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                    </div>
                  </div>

                </CardContent>
                <CardFooter className="bg-muted/30 border-t px-6 py-4 flex justify-end">
                  <Button type="submit" disabled={isPending} className="min-w-[140px]">
                    {isPending ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                        </>
                    ) : (
                        <>
                            <Save className="mr-2 h-4 w-4" /> Save Changes
                        </>
                    )}
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </Card>
        </div>
      </div>
    </div>
  );
}

function DepartmentSkeleton() {
    return (
        <div className="container max-w-5xl mx-auto py-8 space-y-8">
            <div className="flex items-center gap-4">
                <Skeleton className="h-16 w-16 rounded-xl" />
                <div className="space-y-2">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-4 w-96" />
                </div>
            </div>
            <Separator />
            <div className="grid gap-8 lg:grid-cols-3">
                <div className="space-y-6">
                    <Skeleton className="h-[200px] w-full rounded-xl" />
                </div>
                <div className="lg:col-span-2">
                    <Skeleton className="h-[500px] w-full rounded-xl" />
                </div>
            </div>
        </div>
    )
}