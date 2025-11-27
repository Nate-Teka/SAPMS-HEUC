"use client";

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { ApiUser } from "@/types";
import React from "react";

// --- FIX 1: Corrected Props Interface ---
interface EditUserDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: ApiUser | null;

  // 'allRoles' is a top-level prop now, not inside formValues.
  // I've also corrected the type to be an array of role objects.
  allRoles: { id: number; name: string }[];

  formValues: {
    firstName: string;
    middleName: string;
    lastName: string;
    username: string;
    email: string;
    deleted: boolean;
    // 'roles' is back, as this holds the user's *selected* roles
    roles: { id: number; name: string }[];
    phoneNumber: string;
    gender: string;
  };

  setFormValues: React.Dispatch<
    React.SetStateAction<{
      firstName: string;
      middleName: string;
      lastName: string;
      username: string;
      email: string;
      deleted: boolean;
      roles: { id: number; name: string }[];
      phoneNumber: string;
      gender: string;
    }>
  >;

  onSave: () => void | Promise<void>;
}

// --- FIX 2: Added 'allRoles' to function arguments ---
export function EditUserDrawer({
  open,
  onOpenChange,
  user,
  formValues,
  setFormValues,
  onSave,
  allRoles, // Destructure the new prop here
}: EditUserDrawerProps) {
  if (!user) return null;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="flex justify-center items-center w-[600px] max-w-full p-6">
        <div className="w-full max-w-md">
          <DrawerHeader>
            <DrawerTitle>Edit User Account</DrawerTitle>
          </DrawerHeader>

          <div className="space-y-8 mt-6">
            {/* PERSONAL INFO (No changes) */}
            <section>
              <h2 className="text-lg font-semibold mb-3">
                Personal Information
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">First Name</label>
                  <Input
                    value={formValues.firstName}
                    onChange={(e) =>
                      setFormValues((v) => ({ ...v, firstName: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Middle Name</label>
                  <Input
                    value={formValues.middleName}
                    onChange={(e) =>
                      setFormValues((v) => ({
                        ...v,
                        middleName: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Last Name</label>
                  <Input
                    value={formValues.lastName}
                    onChange={(e) =>
                      setFormValues((v) => ({ ...v, lastName: e.target.value }))
                    }
                  />
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-lg font-semibold mb-3">
                Account Information
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Email</label>
                  <Input
                    value={formValues.email}
                    onChange={(e) =>
                      setFormValues((v) => ({ ...v, email: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">
                    Username (read-only)
                  </label>
                  <Input
                    value={formValues.username}
                    disabled
                    className="bg-muted"
                  />
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-lg font-semibold mb-3">System Role</h2>
              <label className="text-sm font-medium mb-1 block">
                Primary Role
              </label>

              <Select
                value={formValues.roles?.[0]?.name ?? ""}
                
                onValueChange={(roleName) => {
                  const selectedRole = allRoles.find(
                    (role: { id: number; name: string }) =>
                      role.name === roleName
                  );

                  if (selectedRole) {
                    setFormValues((v) => ({
                      ...v,
                      roles: [selectedRole],
                    }));
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  {allRoles.map((role) => (
                    <SelectItem key={role.id} value={role.name}>
                      {role.name.replace("_", " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </section>

            <section>
              <h2 className="text-lg font-semibold mb-3">Account Status</h2>
              <div className="flex gap-4">
                <Button
                  variant={!formValues.deleted ? "secondary" : "ghost"}
                  onClick={() =>
                    setFormValues((v) => ({ ...v, deleted: false }))
                  }
                >
                  Active
                </Button>
                <Button
                  variant={formValues.deleted ? "destructive" : "ghost"}
                  onClick={() =>
                    setFormValues((v) => ({ ...v, deleted: true }))
                  }
                >
                  Deactivated
                </Button>
              </div>
            </section>
          </div>

          <DrawerFooter className="pt-6 flex gap-2">
            <Button onClick={onSave} className="w-full">
              Save changes
            </Button>
            <DrawerClose asChild>
              <Button variant="outline" className="w-full">
                Cancel
              </Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}