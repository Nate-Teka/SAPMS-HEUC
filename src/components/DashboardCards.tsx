import { TotalUsers } from '@/components/totaluserstest';

export default function DashboardCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-primary-foreground p-1 rounded-xl">
        <TotalUsers />
      </div>
      <div className="bg-primary-foreground p-4 rounded-xl shadow-sm">
        {/* Add chart or card content here */}
      </div>
      <div className="bg-primary-foreground p-4 rounded-xl shadow-sm">
        {/* Add chart or card content here */}
      </div>
      <div className="bg-primary-foreground p-4 rounded-xl shadow-sm">
        {/* Add chart or card content here */}
      </div>
    </div>
  );
}