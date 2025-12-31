"use client";

import * as React from "react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { useCreateUser } from "@/lib/api/users/user.hooks";
import { User, Mail, Briefcase, Loader2, UserPlus } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export const AddUserModal = ({ children }: { children: React.ReactNode }) => {
  const [open, setOpen] = React.useState(false);
  
  // Reset form helper
  const initialFormState = {
    firstName: "",
    middleName: "",
    lastName: "",
    email: "",
    roles: [] as number[],
  };

  const [formData, setFormData] = React.useState(initialFormState);

  // Hook handles the API call
  // Note: We pass the onSuccess callback to close the modal
  const { mutate: createUser, isPending } = useCreateUser(() => {
    setOpen(false); 
    setFormData(initialFormState);
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Send only what is required
    createUser({
        firstName: formData.firstName,
        lastName: formData.lastName,
        middleName: formData.middleName, 
        email: formData.email,
        roles: formData.roles,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 rounded-full">
                <UserPlus className="h-5 w-5 text-primary" />
            </div>
            <DialogTitle>Create New User</DialogTitle>
          </div>
          <DialogDescription>
            Enter the user's basic details. They will receive an email to complete their profile.
          </DialogDescription>
        </DialogHeader>

        <Separator />

        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          
          {/* Section 1: Name */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="col-span-12 sm:col-span-5 space-y-2">
                    <Label htmlFor="firstName">First Name <span className="text-red-500">*</span></Label>
                    <Input
                        id="firstName"
                        name="firstName"
                        placeholder="John"
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="col-span-12 sm:col-span-2 space-y-2">
                    <Label htmlFor="middleName">Middle</Label>
                    <Input
                        id="middleName"
                        name="middleName"
                        placeholder="M."
                        value={formData.middleName}
                        onChange={handleChange}
                    />
                </div>
                <div className="col-span-12 sm:col-span-5 space-y-2">
                    <Label htmlFor="lastName">Last Name <span className="text-red-500">*</span></Label>
                    <Input
                        id="lastName"
                        name="lastName"
                        placeholder="Doe"
                        value={formData.lastName}
                        onChange={handleChange}
                        required
                    />
                </div>
            </div>
          </div>

          {/* Section 2: Email & Role */}
          <div className="space-y-4">
             <div className="space-y-2">
                <Label htmlFor="email">Email Address <span className="text-red-500">*</span></Label>
                <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        className="pl-9"
                        placeholder="john.doe@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                </div>
             </div>

             <div className="space-y-2">
                <Label className="flex items-center gap-2">
                    <Briefcase className="h-3.5 w-3.5" /> System Role <span className="text-red-500">*</span>
                </Label>
                <Select
                    value={formData.roles[0]?.toString() ?? undefined}
                    onValueChange={(val) =>
                    setFormData({ ...formData, roles: [parseInt(val, 10)] })
                    }
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Select Access Level" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="1" className="font-medium text-purple-600">SYSTEM_ADMIN</SelectItem>
                        <SelectItem value="2">STUDENT</SelectItem>
                        <SelectItem value="3">INSTRUCTOR</SelectItem>
                        <SelectItem value="4">DEPARTMENT_HEAD</SelectItem>
                        <SelectItem value="5">PROGRAM_OFFICER</SelectItem>
                        <SelectItem value="6">VICE_PRESIDENT</SelectItem>
                        <SelectItem value="7">REGISTRAR</SelectItem>
                    </SelectContent>
                </Select>
             </div>
          </div>

          <DialogFooter className="pt-2">
            <Button variant="outline" type="button" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button 
                type="submit" 
                disabled={formData.roles.length === 0 || isPending}
                className="min-w-[100px]"
            >
              {isPending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                </>
              ) : (
                "Create User"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};