"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { ApiUser } from "@/types";
import React from "react";

interface EditUserSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: ApiUser | null;
  formValues: UserFormValues;
  setFormValues: React.Dispatch<React.SetStateAction<UserFormValues>>;
  onSave: () => void;
}


interface UserFormValues {
  firstName: string;
  middleName: string;
  lastName: string;
  username: string;
  email: string;
  phoneNumber: string;
  gender: string;
  deleted: boolean;
  roles: { id: number; name: string }[];
}


export default function EditUserSheet({
  open,
  onOpenChange,
  user,
  formValues,
  setFormValues,
  onSave,
}: EditUserSheetProps) {
  if (!user) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[850px] overflow-y-auto">
        <SheetHeader className="border-b pb-4">
          <SheetTitle className="text-xl font-semibold">Edit User Account</SheetTitle>
        </SheetHeader>

        {/* BODY */}
        <div className="mt-6 space-y-10">

          {/* PERSONAL INFO */}
          <section>
            <h2 className="text-lg font-semibold mb-4">Personal Information</h2>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-sm font-medium">First name</label>
                <Input value={formValues.firstName} onChange={(e) => setFormValues(v => ({ ...v, firstName: e.target.value }))} />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">Last name</label>
                <Input value={formValues.lastName} onChange={(e) => setFormValues(v => ({ ...v, lastName: e.target.value }))} />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">Middle name</label>
                <Input value={formValues.middleName} onChange={(e) => setFormValues(v => ({ ...v, middleName: e.target.value }))} />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">Gender</label>
                <Select value={formValues.gender} onValueChange={(val) => setFormValues(v => ({ ...v, gender: val }))}>
                  <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="UNSPECIFIED">Unspecified</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </section>

          {/* ACCOUNT INFO */}
          <section>
            <h2 className="text-lg font-semibold mb-4">Account Information</h2>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-sm font-medium">Username (read-only)</label>
                <Input value={formValues.username} disabled className="bg-muted" />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">Email (read-only)</label>
                <Input value={formValues.email} disabled className="bg-muted" />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">Phone (read-only)</label>
                <Input value={formValues.phoneNumber} disabled className="bg-muted" />
              </div>
            </div>
          </section>

          {/* ROLE */}
          <section>
            <h2 className="text-lg font-semibold mb-4">System Role</h2>
            <div className="space-y-1">
              <label className="text-sm font-medium">Primary Role</label>
              <Input
                value={formValues.roles?.[0]?.name ?? ""}
                onChange={(e) =>
                  setFormValues(v => ({
                    ...v,
                    roles: v.roles.length
                      ? [{ ...v.roles[0], name: e.target.value }]
                      : [{ id: 0, name: e.target.value }],
                  }))
                }
              />
            </div>
          </section>

          {/* STATUS */}
          <section>
            <h2 className="text-lg font-semibold mb-4">Account Status</h2>
            <div className="flex gap-4">
              <Button
                variant={formValues.deleted ? "ghost" : "secondary"}
                onClick={() => setFormValues(v => ({ ...v, deleted: false }))}
              >
                Active
              </Button>
              <Button
                variant={formValues.deleted ? "destructive" : "ghost"}
                onClick={() => setFormValues(v => ({ ...v, deleted: true }))}
              >
                Deactivated
              </Button>
            </div>
          </section>
        </div>

        <SheetFooter className="mt-10">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="w-40">Cancel</Button>
          <Button className="w-40" onClick={onSave}>Save changes</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
