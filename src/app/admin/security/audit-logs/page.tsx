import AuditLogTable from "./AuditLogTable";

export default function AuditLogsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">System Audit Logs</h1>
        <p className="text-sm text-muted-foreground">
          View all tracked actions performed by users across the system.
        </p>
      </div>

      <AuditLogTable />
    </div>
  );
}