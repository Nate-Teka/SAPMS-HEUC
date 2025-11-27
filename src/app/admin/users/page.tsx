"use client";

import UserTable from "@/components/user-management/Users-table-enterprize";

export default function UserManagementPage() {
  return (
    <div className="flex flex-col p-4 md:p-6 space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-medium tracking-tight">User Management</h1>
        <p className="text-muted-foreground text-sm">
          Manage users and their account permissions here.
        </p>
      </header>

      <section>
        <UserTable />
      </section>
    </div>
  );
}
