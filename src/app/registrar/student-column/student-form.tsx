"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useGetDepartments,
  useGetPrograms,
  useGetSections,
} from "@/lib/api/student/student.hooks";

import {
  Student,
  RegisterStudentRequest,
  UpdateStudentRequest,
} from "@/lib/api/student/student.types";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Input } from "@/components/ui/input";

const registerSchema = z.object({
  studentId: z.string().min(1, "Student ID is required"),
  firstName: z.string().min(1, "First name is required"),
  middleName: z.string().optional(),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  departmentId: z.coerce.number().positive("Department is required"),
  programId: z.coerce.number().positive("Program is required"),
  yearLevel: z.coerce.number().int().min(1).max(8),
  sectionId: z.coerce.number().positive("Section is required"),
});

const updateSchema = z.object({
  firstName: z.string().min(2, "First name is required"),
  middleName: z.string().optional(),
  lastName: z.string().min(2, "Last name is required"),
  email: z.string().email("Invalid email address"),
  programId: z.coerce.number().positive("Program is required"),
  yearLevel: z.coerce.number().int().min(1).max(8),
  status: z.enum(["ACTIVE", "INACTIVE", "GRADUATED", "WITHDRAWN", "DISMISSED"]),
  sectionId: z.coerce.number().positive("Section is required"),
});

interface StudentFormProps {
  mode: "add" | "edit";
  initialData?: Student | null;
  onSubmit: (data: any) => void;
  isPending: boolean;
  onClose: () => void;
}

export const StudentForm: React.FC<StudentFormProps> = ({
  mode,
  initialData,
  onSubmit,
  isPending,
  onClose,
}) => {
  const isEdit = mode === "edit";
  const schema = isEdit ? updateSchema : registerSchema;
  type FormValues = z.infer<typeof schema>;

  const defaultValues = React.useMemo(() => {
    if (isEdit && initialData) {
      return {
        firstName: initialData.firstName,
        middleName: initialData.middleName,
        lastName: initialData.lastName,
        email: initialData.email,
        programId: initialData.programId,
        yearLevel: initialData.yearLevel,
        status: initialData.status as any,
      };
    }
    return {
      studentId: "",
      firstName: "",
      middleName: "",
      lastName: "",
      email: "",
      departmentId: undefined,
      programId: undefined,
      sectionId: undefined,
      yearLevel: 1,
    };
  }, [isEdit, initialData]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema as any) as any,
    defaultValues: defaultValues as any,
  });

  const { data: departments, isLoading: isLoadingDepts } = useGetDepartments();
  const { data: programs, isLoading: isLoadingProgs } = useGetPrograms();
  const { data: sections, isLoading: isLoadingSections } = useGetSections();
  console.log("sections: ", sections);
  const watchedDeptId = form.watch(
    (isEdit ? "programId" : "departmentId") as "departmentId"
  );
  const watchedProgId = form.watch("programId");
  const watchedYear = form.watch("yearLevel");

  const filteredPrograms = React.useMemo(() => {
    if (!programs) return [];
    if (isEdit) return programs;
    if (!watchedDeptId) return [];
    return programs.filter((p) => p.departmentId === watchedDeptId);
  }, [programs, watchedDeptId, isEdit]);

  const filteredSections = React.useMemo(() => {
    if (!sections || !watchedProgId || !watchedYear) return [];
    return sections.filter(
      (s) =>
        // added number casting to make typescript happy and my life easier
      s.programId === watchedProgId && (s as any).yearLevel === Number(watchedYear)
    );
  }, [sections, watchedProgId, watchedYear]);
  console.log("filtered sections: ", filteredSections)

  const handleSubmit = (values: FormValues) => {
    if (isEdit) {
      onSubmit(values as UpdateStudentRequest);
    } else {
      onSubmit({ ...values } as RegisterStudentRequest);
    }
  };
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          {!isEdit && (
            <FormField
              control={form.control}
              name="studentId"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Student ID *</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., RCS/001/22" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name *</FormLabel>
                <FormControl>
                  <Input placeholder="Abebe" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="middleName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Middle Name *</FormLabel>
                <FormControl>
                  <Input placeholder="Kebede" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name *</FormLabel>
                <FormControl>
                  <Input placeholder="Kebede" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className={isEdit ? "col-span-2" : ""}>
                <FormLabel>Email *</FormLabel>
                <FormControl>
                  <Input placeholder="abebe@example.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {!isEdit && (
            <FormField
              control={form.control}
              name="departmentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Department *</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      const numericValue = Number(value);
                      field.onChange(numericValue);
                      form.setValue("programId", undefined as any);
                      form.setValue("sectionId", undefined as any);
                    }}
                    value={field.value ? String(field.value) : undefined}
                    disabled={isLoadingDepts}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {departments?.map((d) => (
                        <SelectItem key={d.id} value={String(d.id)}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="programId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Program *</FormLabel>
                <Select
                  onValueChange={(value) => {
                    const numericValue = Number(value);
                    field.onChange(numericValue);
                    form.setValue("sectionId", undefined as any);
                  }}
                  value={field.value ? String(field.value) : undefined}
                  disabled={isLoadingProgs || (!isEdit && !watchedDeptId)}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select program" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {filteredPrograms?.map((p) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="yearLevel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Year Level *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1"
                    max="8"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      form.setValue("sectionId", undefined as any); // Reset section
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="sectionId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Section *</FormLabel>
                <Select
                  onValueChange={(val) => field.onChange(Number(val))}
                  value={field.value ? String(field.value) : ""}
                  disabled={isLoadingSections || !watchedProgId || !watchedYear}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select section" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {filteredSections?.map((s) => (
                      <SelectItem key={s.id} value={String(s.id)}>
                        {s.name} (Cap: {(s as any).capacity ?? "N/A"})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {isEdit && (
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="INACTIVE">Inactive</SelectItem>
                      <SelectItem value="GRADUATED">Graduated</SelectItem>
                      <SelectItem value="WITHDRAWN">Withdrawn</SelectItem>
                      <SelectItem value="DISMISSED">Dismissed</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save Student"}
          </Button>
        </div>
      </form>
    </Form>
  );
};
